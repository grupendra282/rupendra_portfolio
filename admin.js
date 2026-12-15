
// ======================================
// RUPENDRA PORTFOLIO - ADMIN DASHBOARD
// ======================================

// SUPABASE CONFIGURATION
const ADMIN_SUPABASE_URL = "https://tgfldzebtmcorkdbexjl.supabase.co";

// Paste your existing sb_publishable key here locally
const ADMIN_SUPABASE_KEY = "sb_publishable_1jpJmNR1g_-K9rwChDC2qQ_Zl532ECf";

const adminClient = window.supabase.createClient(
    ADMIN_SUPABASE_URL,
    ADMIN_SUPABASE_KEY,
    {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    }
);

// HTML ELEMENTS
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const loginSection = document.getElementById("login");
const dashboard = document.getElementById("dashboard");
const message = document.getElementById("message");

const projectMessage = document.getElementById("projectMessage");
const saveProjectBtn = document.getElementById("saveProjectBtn");
const projectsList = document.getElementById("projectsList");

let editingProjectId = null;

// ======================================
// INITIAL PAGE DISPLAY
// ======================================

loginSection.style.display = "block";
dashboard.style.display = "none";

// ======================================
// ADMIN LOGIN
// ======================================

loginBtn.addEventListener("click", async function () {

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        message.textContent = "Enter email and password.";
        return;
    }

    loginBtn.disabled = true;
    message.textContent = "Checking login...";

    try {

        const { data, error } =
            await adminClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {
            message.textContent = error.message;
            return;
        }

        const { data: admin, error: adminError } =
            await adminClient
                .from("admin_users")
                .select("user_id")
                .eq("user_id", data.user.id)
                .maybeSingle();

        if (adminError || !admin) {
            await adminClient.auth.signOut();
            message.textContent = "Access denied. Admin account only.";
            return;
        }

        loginSection.style.display = "none";
        dashboard.style.display = "block";

        message.textContent = "Admin login successful!";

        loadProjects();

    } catch (error) {

        message.textContent = error.message;

    } finally {

        loginBtn.disabled = false;

    }
});

// ======================================
// SAVE OR UPDATE PROJECT
// ======================================

saveProjectBtn.addEventListener("click", async function () {

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();

    const technologies =
        document.getElementById("technologies").value.trim();

    const githubUrl =
        document.getElementById("githubUrl").value.trim();

    const liveDemoUrl =
        document.getElementById("liveDemoUrl").value.trim();

    const category =
        document.getElementById("category").value.trim();

    const isPublished =
        document.getElementById("isPublished").checked;

    const imageFile =
        document.getElementById("projectImage").files[0];

    if (!title || !description) {
        projectMessage.textContent =
            "Enter project title and description.";
        return;
    }

    saveProjectBtn.disabled = true;
    projectMessage.textContent = "Saving project...";

    try {

        let imageUrl =
            document.getElementById("projectImage")
                .dataset.existingUrl || "";

        // IMAGE UPLOAD
        if (imageFile) {

            if (imageFile.size > 5 * 1024 * 1024) {
                projectMessage.textContent =
                    "Image must be smaller than 5 MB.";
                return;
            }

            const fileName =
                Date.now() + "-" +
                imageFile.name.replace(/[^a-zA-Z0-9.-]/g, "_");

            const { error: uploadError } =
                await adminClient.storage
                    .from("project-images")
                    .upload(fileName, imageFile);

            if (uploadError) {
                projectMessage.textContent = uploadError.message;
                return;
            }

            const { data: imageData } =
                adminClient.storage
                    .from("project-images")
                    .getPublicUrl(fileName);

            imageUrl = imageData.publicUrl;
        }

        const projectData = {
            title: title,
            description: description,
            image_url: imageUrl,
            technologies: technologies,
            github_url: githubUrl,
            live_demo_url: liveDemoUrl,
            category: category,
            is_published: isPublished
        };

        let result;

        if (editingProjectId !== null) {

            result = await adminClient
                .from("projects")
                .update(projectData)
                .eq("id", editingProjectId);

        } else {

            result = await adminClient
                .from("projects")
                .insert([projectData]);

        }

        if (result.error) {
            projectMessage.textContent = result.error.message;
            return;
        }

        projectMessage.textContent =
            "Project saved successfully!";

        clearProjectForm();
        await loadProjects();

    } catch (error) {

        projectMessage.textContent = error.message;

    } finally {

        saveProjectBtn.disabled = false;

    }
});

// ======================================
// LOAD PROJECTS
// ======================================

async function loadProjects() {

    const { data, error } = await adminClient
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        projectsList.textContent = error.message;
        return;
    }

    projectsList.innerHTML = "";

    if (!data || data.length === 0) {
        projectsList.textContent = "No projects added yet.";
        return;
    }

    data.forEach(function (project) {

        const card = document.createElement("div");

        card.style.background = "#151a35";
        card.style.padding = "15px";
        card.style.margin = "15px 0";
        card.style.borderRadius = "10px";

        const heading = document.createElement("h3");
        heading.textContent = project.title;

        const description = document.createElement("p");
        description.textContent = project.description;

        const status = document.createElement("p");
        status.textContent =
            project.is_published ? "Published" : "Draft";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editProject(project);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteProject(project.id);
        });

        card.append(
            heading,
            description,
            status,
            editButton,
            deleteButton
        );

        projectsList.appendChild(card);

    });
}

// ======================================
// EDIT PROJECT
// ======================================

function editProject(project) {

    editingProjectId = project.id;

    document.getElementById("title").value =
        project.title || "";

    document.getElementById("description").value =
        project.description || "";

    document.getElementById("technologies").value =
        project.technologies || "";

    document.getElementById("githubUrl").value =
        project.github_url || "";

    document.getElementById("liveDemoUrl").value =
        project.live_demo_url || "";

    document.getElementById("category").value =
        project.category || "";

    document.getElementById("isPublished").checked =
        project.is_published;

    const imageInput =
        document.getElementById("projectImage");

    imageInput.value = "";
    imageInput.dataset.existingUrl =
        project.image_url || "";

    saveProjectBtn.textContent = "Update Project";

    projectMessage.textContent =
        "Editing: " + project.title;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ======================================
// DELETE PROJECT
// ======================================

async function deleteProject(projectId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    const { error } = await adminClient
        .from("projects")
        .delete()
        .eq("id", projectId);

    if (error) {
        projectMessage.textContent = error.message;
        return;
    }

    projectMessage.textContent =
        "Project deleted successfully!";

    await loadProjects();
}

// ======================================
// CLEAR PROJECT FORM
// ======================================

function clearProjectForm() {

    editingProjectId = null;

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("technologies").value = "";
    document.getElementById("githubUrl").value = "";
    document.getElementById("liveDemoUrl").value = "";
    document.getElementById("category").value = "";

    document.getElementById("isPublished").checked = false;

    const imageInput =
        document.getElementById("projectImage");

    imageInput.value = "";
    delete imageInput.dataset.existingUrl;

    saveProjectBtn.textContent = "Save Project";
}

// ======================================
// LOGOUT
// ======================================

logoutBtn.addEventListener("click", async function () {

    await adminClient.auth.signOut();

    dashboard.style.display = "none";
    loginSection.style.display = "block";

    document.getElementById("password").value = "";
    document.getElementById("email").value = "";

    projectsList.innerHTML = "";

    clearProjectForm();

    message.textContent = "Logged out successfully.";

});
// RESUME UPLOAD / REPLACE

document.getElementById("uploadResumeBtn").addEventListener("click", async function () {

    const resumeFile = document.getElementById("resumeFile").files[0];
    const resumeMessage = document.getElementById("resumeMessage");

    if (!resumeFile) {
        resumeMessage.textContent = "Please select a PDF file.";
        return;
    }

    if (resumeFile.type !== "application/pdf") {
        resumeMessage.textContent = "Only PDF files are allowed.";
        return;
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
        resumeMessage.textContent = "PDF must be below 5 MB.";
        return;
    }

    const { data: sessionData } = await adminClient.auth.getSession();

    if (!sessionData.session) {
        resumeMessage.textContent = "Please login first.";
        return;
    }

    resumeMessage.textContent = "Uploading Resume...";

    const { error } = await adminClient.storage
        .from("resumes")
        .upload("Rupendra_Resume.pdf", resumeFile, {
            upsert: true,
            contentType: "application/pdf"
        });

    if (error) {
        resumeMessage.textContent = error.message;
        return;
    }

    resumeMessage.textContent = "Resume uploaded successfully!";
});