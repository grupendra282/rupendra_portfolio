
// =====================================================
// RUPENDRA PORTFOLIO - FUTURISTIC JAVASCRIPT
// Supabase | Resume | Dynamic Projects | Details Popup
// =====================================================


// 1. 3D HOLOGRAM MOUSE EFFECT

const hologram = document.querySelector(".hologram-card");

if (hologram) {
    hologram.addEventListener("mousemove", event => {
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


// 2. SMOOTH NAVIGATION

document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", function () {
        document.querySelectorAll("nav a").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});


// 3. REVEAL SECTIONS

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll(
        ".section, .skill-card, .project-card"
    ).forEach(element => {
        element.classList.add("reveal");
        observer.observe(element);
    });
}


// 4. CONSOLE

console.log("SYSTEM ONLINE - RUPENDRA PORTFOLIO 2035");
console.log("Welcome to my digital universe!");


// 5. SUPABASE CONFIGURATION

const SUPABASE_URL =
    "https://tgfldzebtmcorkdbexjl.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_1jpJmNR1g_-K9rwChDC2qQ_Zl532ECf";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase Connected Successfully!");


// 6. TEST DATABASE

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


// 7. LOAD RESUME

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

    if (data?.signedUrl) {
        resumeLink.href = data.signedUrl;
        resumeLink.target = "_blank";
        console.log("Resume URL Generated Successfully!");
    }
}

loadResume();


// 8. ESCAPE DATABASE TEXT

function escapeProjectText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// 9. NORMALIZE DESCRIPTION

function normalizeDescription(value) {
    if (typeof value === "string") {
        return value.trim();
    }

    if (typeof value === "number") {
        return String(value);
    }

    if (Array.isArray(value)) {
        return value
            .map(normalizeDescription)
            .filter(Boolean)
            .join(" ");
    }

    if (value && typeof value === "object") {
        return normalizeDescription(
            value.description ??
            value.project_description ??
            value.text ??
            value.content ??
            value.value
        );
    }

    return "";
}


// 10. GET PROJECT DESCRIPTION

function getProjectDescription(project) {

    const possibleFields = [
        "description",
        "project_description",
        "projectDescription",
        "details",
        "project_details",
        "about",
        "project_details_text",
        "overview",
        "long_description",
        "project_overview",
        "summary"
    ];

    // Check normal column names
    for (const field of possibleFields) {
        const value = normalizeDescription(project[field]);

        if (value) {
            console.log("DESCRIPTION FOUND:", field);
            return value;
        }
    }

    // Check other columns containing description-related names
    for (const [field, value] of Object.entries(project)) {
        if (/description|overview|about|details|summary/i.test(field)) {
            const result = normalizeDescription(value);

            if (result) {
                console.log("DESCRIPTION FOUND IN:", field);
                return result;
            }
        }
    }

    console.error(
        "No description value found. Project data:",
        JSON.stringify(project, null, 2)
    );

    return "Project description has not been added in the database.";
}


// 11. NORMALIZE TECHNOLOGIES

function normalizeTechnologies(value) {
    if (!value) return [];

    if (Array.isArray(value)) {
        return value.map(item => {
            if (typeof item === "object" && item !== null) {
                return item.name || item.title || item.label || "";
            }
            return String(item);
        }).map(item => item.trim()).filter(Boolean);
    }

    if (typeof value === "object") {
        return Object.values(value)
            .map(item => String(item).trim())
            .filter(Boolean);
    }

    if (typeof value === "string") {
        const text = value.trim();

        if (!text) return [];

        if (text.startsWith("[") || text.startsWith("{")) {
            try {
                return normalizeTechnologies(JSON.parse(text));
            } catch (error) {
                console.warn("Technology JSON parsing failed:", error);
            }
        }

        return text.split(/[,;|]/)
            .map(item => item.trim())
            .filter(Boolean);
    }

    return [];
}


// 12. GET PROJECT TECHNOLOGIES

function getProjectTechnologies(project) {
    const possibleFields = [
        "technologies",
        "technology",
        "tech_stack",
        "techStack",
        "tech",
        "languages",
        "programming_languages",
        "tools",
        "skills",
        "technologies_used"
    ];

    for (const field of possibleFields) {
        const result = normalizeTechnologies(project[field]);

        if (result.length > 0) {
            return result;
        }
    }

    return [];
}


// 13. LOAD PROJECTS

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

    // COMPLETE FOODHUB DATA

    const foodhub = data.find(
        project => project.title?.trim().toUpperCase() === "FOODHUB"
    );

    if (foodhub) {
        console.log(
            "FOODHUB RAW JSON:",
            JSON.stringify(foodhub, null, 2)
        );
    }

    // PROJECT CARDS

    projectGrid.innerHTML = data.map((project, index) => `
        <div class="glass-panel project-card"
             data-project-index="${index}"
             tabindex="0"
             role="button"
             aria-label="View ${escapeProjectText(project.title)} details">

            <span class="project-category">
                ${escapeProjectText(project.category || "General")}
            </span>

            <h3>
                ${escapeProjectText(project.title || "Untitled Project")}
            </h3>

            <p>Click to view project details</p>

        </div>
    `).join("");

    // CARD CLICK

    projectGrid.querySelectorAll(".project-card").forEach(card => {
        const openDetails = () => {
            const index = Number(card.dataset.projectIndex);
            const project = data[index];

            if (project) {
                showProjectDetails(project);
            }
        };

        card.addEventListener("click", openDetails);

        card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openDetails();
            }
        });
    });

    console.log("Projects Displayed Successfully!");
}


// 14. SHOW PROJECT DETAILS

function showProjectDetails(project) {
    console.log("SELECTED PROJECT:", project);

    const oldModal = document.getElementById("projectDetailsModal");
    if (oldModal) oldModal.remove();

    const description = getProjectDescription(project);
    const technologies = getProjectTechnologies(project);

    console.log("FINAL DESCRIPTION:", description);
    console.log("FINAL TECHNOLOGIES:", technologies);

    const modal = document.createElement("div");

    modal.id = "projectDetailsModal";
    modal.className = "project-modal";

    modal.innerHTML = `
        <div class="project-modal-content">

            <button class="project-modal-close"
                    aria-label="Close project details">
                &times;
            </button>

            <span class="project-category">
                ${escapeProjectText(project.category || "General")}
            </span>

            <h2>
                ${escapeProjectText(project.title || "Untitled Project")}
            </h2>

            <h3>Project Description</h3>

            <p>
                ${escapeProjectText(description)}
            </p>

            <h3>Technologies Used</h3>

            <div class="tech-tags">
                ${
                    technologies.length
                    ? technologies.map(tech => `
                        <span>${escapeProjectText(tech)}</span>
                    `).join("")
                    : "<p>Technologies not added yet.</p>"
                }
            </div>

        </div>
    `;

    document.body.appendChild(modal);

    // CLOSE MODAL

    const closeModal = () => {
        modal.remove();
        document.removeEventListener("keydown", handleEscape);
    };

    modal.querySelector(".project-modal-close")
        .addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    const handleEscape = event => {
        if (event.key === "Escape") closeModal();
    };

    document.addEventListener("keydown", handleEscape);
}


// 15. LOAD PROJECTS

loadProjects();


// 16. FINAL MESSAGE

console.log("RUPENDRA PORTFOLIO READY!");
