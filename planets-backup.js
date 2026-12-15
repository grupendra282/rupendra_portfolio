
// ==========================================
// RUPENDRA PORTFOLIO - 3D SOLAR SYSTEM
// ==========================================

const threeScript = document.createElement("script");

threeScript.src =
    "https://unpkg.com/three@0.128.0/build/three.min.js";

threeScript.onload = () => {

    const THREE = window.THREE;

    // BACKGROUND
    document.body.style.background = "#02030a";

    document.querySelectorAll(
        ".alien-galaxy, .background-glow, .grid-background"
    ).forEach(element => {
        element.style.display = "none";
    });

    const style = document.createElement("style");

    style.textContent = `
        body::before {
            display: none !important;
        }

        canvas.real-space-canvas {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
            pointer-events: none;
        }

        body > *:not(canvas) {
            position: relative;
            z-index: 1;
        }
    `;

    document.head.appendChild(style);

    // SCENE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02030a);

    const camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 0, 35);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.domElement.className = "real-space-canvas";

    document.body.prepend(renderer.domElement);

    // LIGHTING
    scene.add(
        new THREE.AmbientLight(0x8899bb, 0.65)
    );

    const sunLight = new THREE.PointLight(
        0xffc477,
        3.5,
        180
    );

    sunLight.position.set(-14, 7, 5);
    scene.add(sunLight);

    // STAR FIELD
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = [];

    for (let i = 0; i < 4000; i++) {

        starPositions.push(
            (Math.random() - 0.5) * 250,
            (Math.random() - 0.5) * 150,
            -Math.random() * 120
        );

    }

    starGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(starPositions, 3)
    );

    const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.13,
        transparent: true,
        opacity: 0.9
    });

    const stars = new THREE.Points(
        starGeometry,
        starMaterial
    );

    scene.add(stars);

    // PROCEDURAL PLANET TEXTURES
    // No external image downloads required.

    function createTexture(type) {

        const canvas = document.createElement("canvas");

        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        const gradient = ctx.createLinearGradient(
            0, 0, 0, 512
        );

        const colors = {

            sun: ["#ffb52e", "#ff6b16"],
            earth: ["#063c83", "#0879a8"],
            mars: ["#a43d22", "#e47742"],
            jupiter: ["#d5a16e", "#8f5335"],
            saturn: ["#d9c18d", "#9c8058"]

        };

        gradient.addColorStop(0, colors[type][0]);
        gradient.addColorStop(1, colors[type][1]);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1024, 512);

        // Planet surface details
        if (type === "jupiter" || type === "saturn") {

            for (let y = 0; y < 512; y += 18) {

                const bandColors = type === "jupiter"
                    ? ["#f1c99a", "#a76c45", "#d9aa79"]
                    : ["#ead8a9", "#aa936b", "#c9b184"];

                ctx.fillStyle =
                    bandColors[Math.floor(Math.random() * bandColors.length)];

                ctx.globalAlpha = 0.45 + Math.random() * 0.3;

                ctx.fillRect(
                    0,
                    y,
                    1024,
                    8 + Math.random() * 15
                );

            }

            ctx.globalAlpha = 1;

            if (type === "jupiter") {

                ctx.fillStyle = "#a94d32";
                ctx.beginPath();
                ctx.ellipse(690, 285, 75, 28, 0, 0, Math.PI * 2);
                ctx.fill();

            }

        }

        // Earth continents
        if (type === "earth") {

            ctx.fillStyle = "#287b45";

            const continents = [
                [230, 170, 100, 70],
                [330, 300, 65, 110],
                [530, 160, 115, 75],
                [690, 290, 85, 120],
                [850, 180, 100, 65]
            ];

            continents.forEach(([x, y, rx, ry]) => {

                ctx.beginPath();

                for (let i = 0; i <= 40; i++) {

                    const angle = (i / 40) * Math.PI * 2;

                    const variation = 0.8 + Math.random() * 0.4;

                    const px = x + Math.cos(angle) * rx * variation;
                    const py = y + Math.sin(angle) * ry * variation;

                    if (i === 0) {
                        ctx.moveTo(px, py);
                    } else {
                        ctx.lineTo(px, py);
                    }

                }

                ctx.closePath();
                ctx.fill();

            });

            // Polar ice
            ctx.fillStyle = "#dceeff";
            ctx.globalAlpha = 0.65;

            ctx.fillRect(0, 0, 1024, 22);
            ctx.fillRect(0, 490, 1024, 22);

            ctx.globalAlpha = 1;

            // Clouds
            ctx.fillStyle = "#ffffff";
            ctx.globalAlpha = 0.2;

            for (let i = 0; i < 120; i++) {

                ctx.beginPath();

                ctx.ellipse(
                    Math.random() * 1024,
                    Math.random() * 512,
                    10 + Math.random() * 35,
                    2 + Math.random() * 7,
                    0,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

            }

            ctx.globalAlpha = 1;

        }

        // Surface details for Mars and Sun
        const detailColor = {
            sun: "#fff0a0",
            mars: "#71301f",
            earth: "#ffffff",
            jupiter: "#70452f",
            saturn: "#796746"
        };

        for (let i = 0; i < 1800; i++) {

            ctx.globalAlpha = Math.random() * 0.18;
            ctx.fillStyle = detailColor[type];

            ctx.beginPath();

            ctx.arc(
                Math.random() * 1024,
                Math.random() * 512,
                1 + Math.random() * 5,
                0,
                Math.PI * 2
            );

            ctx.fill();

        }

        ctx.globalAlpha = 1;

        const texture = new THREE.CanvasTexture(canvas);
        texture.encoding = THREE.sRGBEncoding;

        return texture;

    }

    // PLANET CREATOR
    function createPlanet(
        name,
        radius,
        textureType,
        position
    ) {

        const geometry = new THREE.SphereGeometry(
            radius,
            96,
            96
        );

        const material = new THREE.MeshStandardMaterial({
            map: createTexture(textureType),
            roughness: 0.95,
            metalness: 0
        });

        const planet = new THREE.Mesh(
            geometry,
            material
        );

        planet.position.set(...position);

        scene.add(planet);

        return planet;

    }

    // SUN
    const sunGeometry = new THREE.SphereGeometry(
        4.8,
        96,
        96
    );

    const sunMaterial = new THREE.MeshBasicMaterial({
        map: createTexture("sun")
    });

    const sun = new THREE.Mesh(
        sunGeometry,
        sunMaterial
    );

    sun.position.set(-14, 7, -16);
    scene.add(sun);

    // SUN GLOW
    const glow = new THREE.Mesh(
        new THREE.SphereGeometry(5.8, 64, 64),
        new THREE.MeshBasicMaterial({
            color: 0xff8b32,
            transparent: true,
            opacity: 0.15,
            side: THREE.BackSide
        })
    );

    glow.position.copy(sun.position);
    scene.add(glow);

    // PLANETS
    const mars = createPlanet(
        "Mars",
        1.8,
        "mars",
        [10, 7, -17]
    );

    const earth = createPlanet(
        "Earth",
        2.5,
        "earth",
        [-17, -9, -24]
    );

    const jupiter = createPlanet(
        "Jupiter",
        3.5,
        "jupiter",
        [15, -7, -29]
    );

    const saturn = createPlanet(
        "Saturn",
        2.8,
        "saturn",
        [0, -12, -35]
    );

    // SATURN RINGS
    const saturnRing = new THREE.Group();

    function addRing(inner, outer, color, opacity) {

        const geometry = new THREE.RingGeometry(
            inner,
            outer,
            128
        );

        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: opacity,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        const ring = new THREE.Mesh(
            geometry,
            material
        );

        saturnRing.add(ring);

    }

    addRing(3.0, 3.5, 0xb99b70, 0.75);
    addRing(3.5, 4.0, 0xe0c99b, 0.85);
    addRing(4.0, 4.5, 0x927b5b, 0.65);
    addRing(4.5, 5.3, 0xc5ad83, 0.8);

    saturnRing.position.copy(saturn.position);
    saturnRing.rotation.x = Math.PI / 2.4;
    saturnRing.rotation.y = 0.15;

    scene.add(saturnRing);

    // ATMOSPHERE
    function addAtmosphere(planet, color, radius) {

        const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 64, 64),

            new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.09,
                side: THREE.BackSide
            })
        );

        atmosphere.position.copy(planet.position);
        scene.add(atmosphere);

    }

    addAtmosphere(earth, 0x3b9cff, 2.62);
    addAtmosphere(mars, 0xff623d, 1.9);
    addAtmosphere(jupiter, 0xffb56b, 3.58);

    // ANIMATION
    function animate() {

        requestAnimationFrame(animate);

        sun.rotation.y += 0.001;

        mars.rotation.y += 0.002;
        earth.rotation.y += 0.0015;
        jupiter.rotation.y += 0.001;
        saturn.rotation.y += 0.0012;

        saturnRing.rotation.z += 0.0002;

        stars.rotation.y += 0.00003;

        renderer.render(scene, camera);

    }

    animate();

    // RESPONSIVE
    window.addEventListener("resize", () => {

        camera.aspect =
            window.innerWidth / window.innerHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

    });

};

threeScript.onerror = () => {

    console.error(
        "Three.js could not load. Check your internet connection."
    );

};

document.head.appendChild(threeScript);
