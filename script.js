
/* =====================================================
   RUPENDRA PORTFOLIO - FUTURISTIC JAVASCRIPT
   Supabase | Resume | Dynamic Projects | Project Details
===================================================== */


// 1. 3D HOLOGRAM MOUSE EFFECTF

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


// 2. SMOOTH NAVIGATION

document.querySelectorAll("nav a").forEach(link => {

    link.addEventListener("click", function () {

        document.querySelectorAll("nav a").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});


// 3. REVEAL SECTIONS WHILE SCROLLING

const revealElements = document.querySelectorAll(
    ".section, .skill-card, .project-card"
);

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

            }

        });

    }, { threshold: 0.15 });

    revealElements.forEach(element => {

        element.classList.add("reveal");
        observer.observe(element);

    });

}


// 4. CONSOLE MESSAGES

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


// 6. TEST SUPABASE DATABASE CONNECTION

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


// 7. LOAD LATEST RESUME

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


// 8. SAFELY DISPLAY DATABASE TEXT

function escapeProjectText(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[char]);

}


// 9. LOAD PROJECTS FROM SUPABASE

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
  console.log("FOODHUB FULL DATA:", data?.find(p => p.title === "FOODHUB"));

    if (error) {

        console.error("Projects Loading Error:", error.message);

        projectGrid.innerHTML = "<p>Unable to load projects.</p>";

        return;

    }


    if (!data || data.length === 0) {

        projectGrid.innerHTML = "<p>No projects available.</p>";

        return;

    }


    // DISPLAY PROJECT CARDS

    projectGrid.innerHTML = data.map((project, index) => {

        return `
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
        `;

    }).join("");


    // CARD CLICK EVENT

    projectGrid.querySelectorAll(".project-card").forEach(card => {

        const openDetails = () => {

            const projectIndex = Number(card.dataset.projectIndex);

            const selectedProject = data[projectIndex];

            if (selectedProject) {

                showProjectDetails(selectedProject);

            }

        };


        card.addEventListener("click", openDetails);


        // KEYBOARD SUPPORT

        card.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openDetails();

            }

        });

    });


    console.log("Projects Displayed Successfully!");

}


// 10. SHOW PROJECT DETAILS POPUP

function showProjectDetails(project) {

    // REMOVE OLD POPUP IF EXISTS

    const oldModal = document.getElementById("projectDetailsModal");

    if (oldModal) {

        oldModal.remove();

    }


    // GET TECHNOLOGIES

    const technologies = Array.isArray(project.technologies)
        ? project.technologies
        : [];


    // CREATE POPUP

    const modal = document.createElement("div");

    modal.id = "projectDetailsModal";
    modal.className = "project-modal";


    // POPUP CONTENT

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

                ${escapeProjectText(
                    project.description || "No description available."
                )}

            </p>


            <h3>Technologies Used</h3>

            <div class="tech-tags">

                ${
                    technologies.length > 0

                    ? technologies.map(tech => `
                        <span>
                            ${escapeProjectText(tech)}
                        </span>
                    `).join("")

                    : "<p>Technologies not added yet.</p>"
                }

            </div>

        </div>

    `;


    // ADD POPUP TO PAGE

    document.body.appendChild(modal);


    // CLOSE POPUP FUNCTION

    const closeModal = () => {

        modal.remove();

        document.removeEventListener("keydown", handleEscape);

    };


    // CLOSE BUTTON

    modal.querySelector(".project-modal-close")
        .addEventListener("click", closeModal);


    // CLICK OUTSIDE TO CLOSE

    modal.addEventListener("click", event => {

        if (event.target === modal) {

            closeModal();

        }

    });


    // ESCAPE KEY TO CLOSE

    const handleEscape = event => {

        if (event.key === "Escape") {

            closeModal();

        }

    };

    document.addEventListener("keydown", handleEscape);

}


// 11. START LOADING PROJECTS

loadProjects();


// 12. FINAL MESSAGE

console.log("RUPENDRA PORTFOLIO READY!");
