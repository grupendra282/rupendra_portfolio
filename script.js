
// FUTURISTIC PORTFOLIO JAVASCRIPT

// 1. 3D Hologram Mouse Effect

const hologram = document.querySelector(".hologram-card");

if (hologram) {
    hologram.addEventListener("mousemove", (event) => {
        const rect = hologram.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateX = (y - rect.height / 2) / 15;
        const rotateY = (rect.width / 2 - x) / 15;

        hologram.style.transform =
            `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.04)`;
    });

    hologram.addEventListener("mouseleave", () => {
        hologram.style.transform =
            "perspective(1000px) rotateY(-10deg) rotateX(5deg)";
    });
}


// 2. Smooth Navigation

document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', function () {
        document.querySelectorAll('nav a').forEach(item => {
            item.classList.remove('active');
        });

        this.classList.add('active');
    });
});


// 3. Reveal Sections While Scrolling

const revealElements = document.querySelectorAll(
    '.section, .skill-card, .project-card'
);

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach(element => {
    element.classList.add('reveal');
    observer.observe(element);
});


// 4. Current Year in Console

console.log("SYSTEM ONLINE - RUPENDRA PORTFOLIO 2035");
console.log("Welcome to my digital universe!");
// Supabase Configuration
const SUPABASE_URL = "https://tgfldzebtmcorkdbexjl.supabase.co";
const SUPABASE_KEY = "sb_publishable_1jpJmNR1g_-K9rwChDC2qQ_Zl532ECf";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase Connected Successfully!");
// Test Supabase Database Connection
async function testSupabaseConnection() {
    const { data, error } = await supabaseClient
        .from("projects")
        .select("*");

    if (error) {
        console.error("Database Error:", error.message);
    } else {
        console.log("Database Connected Successfully!");
        console.log("Projects Data:", data);
    }
}

testSupabaseConnection();
// Load Latest Resume
async function loadResume() {
    const resumeLink = document.getElementById("resumeLink");

    if (!resumeLink) {
        console.error("Resume button not found!");
        return;
    }

    const { data, error } = await supabaseClient.storage
        .from("resumes")
        .createSignedUrl("Rupendra_Resume.pdf", 3600);

    if (error) {
        console.error("Resume URL Error:", error.message);
        return;
    }

    if (data && data.signedUrl) {
        resumeLink.href = data.signedUrl;
        resumeLink.target = "_blank";
        console.log("Resume URL Generated Successfully!");
    }
}

loadResume();

// ==========================================
// 5. LOAD PROJECTS FROM SUPABASE
// ==========================================

async function loadProjects() {
    console.log("LOAD PROJECTS FUNCTION STARTING");
    const projectGrid = document.getElementById("projectGrid");

    if (!projectGrid) {
        console.error("Project container not found!");
        return;
    }

    projectGrid.innerHTML = `
        <div class="glass-panel project-card">
            <h3>Loading Projects...</h3>
        </div>
    `;

    const { data, error } = await supabaseClient
        .from("projects")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
    console.log("PROJECT QUERY RESULT:", { data, error });

    if (error) {
        console.error("Projects Loading Error:", error.message);
        projectGrid.innerHTML = "<p>Unable to load projects.</p>";
        return;
    }

    if (!data || data.length === 0) {
        projectGrid.innerHTML = "<p>No projects available.</p>";
        return;
    }

    projectGrid.innerHTML = data.map((project, index) => {

        const technologies = Array.isArray(project.technologies)
            ? project.technologies
            : [];

        const githubButton = project.github_url
            ? `<a href="${project.github_url}" target="_blank" rel="noopener noreferrer" class="primary-btn">GitHub ↗</a>`
            : "";

        const demoButton = project.live_demo_url
            ? `<a href="${project.live_demo_url}" target="_blank" rel="noopener noreferrer" class="secondary-btn">Live Demo ↗</a>`
            : "";

        return `
            <div class="glass-panel project-card">

                <div class="project-number">
                    PROJECT ${String(index + 1).padStart(2, "0")}
                </div>

                <div class="project-icon">◈</div>

                <h3>${escapeProjectText(project.title)}</h3>

                <p>${escapeProjectText(project.description || "")}</p>

                <div class="tech-tags">
                    ${technologies.map(tech =>
                        `<span>${escapeProjectText(tech)}</span>`
                    ).join("")}
                </div>

                <div class="project-buttons">
                    ${githubButton}
                    ${demoButton}
                </div>

            </div>
        `;
    }).join("");

    console.log("Projects Displayed Successfully!");
}

// Safely display database text
function escapeProjectText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

loadProjects();
