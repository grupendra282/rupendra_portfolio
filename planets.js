
/* =====================================================
   RUPENDRA PORTFOLIO - REALISTIC SOLAR SYSTEM
   High Detail | Earth Clouds | Solar Flares | Close View
===================================================== */

const threeScript = document.createElement("script");
threeScript.src = "https://unpkg.com/three@0.128.0/build/three.min.js";

threeScript.onload = () => {

    const THREE = window.THREE;

    // BACKGROUND
    document.body.style.background = "#02030a";

    document.querySelectorAll(
        ".alien-galaxy, .background-glow, .grid-background"
    ).forEach(el => el.style.display = "none");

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

    // CAMERA
    const camera = new THREE.PerspectiveCamera(
        48,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 12, 21);
    camera.lookAt(0, 0, 0);

    // HIGH QUALITY RENDERER
    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
    });

    renderer.setSize(window.innerWidth, window.innerHeight);

    const maxAnisotropy =
        renderer.capabilities.getMaxAnisotropy();

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    renderer.domElement.className = "real-space-canvas";
    document.body.prepend(renderer.domElement);

    // LIGHTING
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));

    const sunLight = new THREE.PointLight(
        0xffffff,
        4.5,
        150
    );

    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // ==========================================
    // FALLBACK TEXTURE GENERATOR
    // ==========================================

    function makeFallback(type) {

        const canvas = document.createElement("canvas");
        canvas.width = 2048;
        canvas.height = 1024;

        const ctx = canvas.getContext("2d");

        const palettes = {
            sun: ["#ff3900", "#ff9900", "#ffe66b"],
            mercury: ["#514c47", "#a49a8d", "#d2c4b5"],
            venus: ["#885126", "#d9a34c", "#f4d99d"],
            earth: ["#06418c", "#1684b7", "#419c50"],
            mars: ["#6d2818", "#c15a35", "#e89b67"],
            jupiter: ["#815035", "#d8b58f", "#f2e1c4"],
            saturn: ["#96774d", "#d8bd8a", "#f2dfb6"],
            uranus: ["#318c9a", "#72c8d2", "#b4e9e9"],
            neptune: ["#092d80", "#1762c0", "#579eea"]
        };

        const colors = palettes[type] || palettes.mercury;

        const gradient = ctx.createLinearGradient(
            0, 0, 0, 1024
        );

        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(0.5, colors[1]);
        gradient.addColorStop(1, colors[2]);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 2048, 1024);

        if (type === "jupiter" || type === "saturn") {

            for (let y = 0; y < 1024; y += 25) {

                ctx.globalAlpha = 0.25;
                ctx.fillStyle =
                    y % 50 === 0 ? "#fff2d5" : "#442719";

                ctx.fillRect(0, y, 2048, 12);
            }
        }

        for (let i = 0; i < 2200; i++) {

            const x = Math.random() * 2048;
            const y = Math.random() * 1024;

            ctx.globalAlpha = Math.random() * 0.15;
            ctx.fillStyle =
                Math.random() > 0.5 ? "#ffffff" : "#24140c";

            ctx.beginPath();
            ctx.arc(
                x, y,
                Math.random() * 8 + 2,
                0, Math.PI * 2
            );
            ctx.fill();
        }

        ctx.globalAlpha = 1;

        return canvas;
    }

    // ==========================================
    // TEXTURE LOADING WITH PROPER FALLBACK
    // Images are in the main project folder
    // ==========================================

    const textureLoader = new THREE.TextureLoader();

    function loadTexture(filename, type) {

        const fallbackCanvas = makeFallback(type);

        const texture = new THREE.CanvasTexture(fallbackCanvas);

        texture.encoding = THREE.sRGBEncoding;
        texture.anisotropy = maxAnisotropy;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;

        // CORRECTED PATH: images are in project root
        textureLoader.load(

            filename,

            loaded => {

                texture.image = loaded.image;
                texture.needsUpdate = true;

                console.log("Texture loaded:", filename);
            },

            undefined,

            () => {

                console.warn(
                    "Fallback texture used:",
                    filename
                );
            }
        );

        return texture;
    }

    function loadAlphaTexture(filename) {

        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, 1024, 512);

        // Fallback cloud patterns
        for (let i = 0; i < 1800; i++) {

            ctx.globalAlpha = Math.random() * 0.85;
            ctx.fillStyle = "#ffffff";

            ctx.beginPath();

            ctx.ellipse(
                Math.random() * 1024,
                Math.random() * 512,
                Math.random() * 35 + 5,
                Math.random() * 12 + 3,
                0, 0, Math.PI * 2
            );

            ctx.fill();
        }

        ctx.globalAlpha = 1;

        const texture = new THREE.CanvasTexture(canvas);

        texture.anisotropy = maxAnisotropy;

        // CORRECTED PATH: images are in project root
        textureLoader.load(

            filename,

            loaded => {

                texture.image = loaded.image;
                texture.needsUpdate = true;

                console.log("Alpha texture loaded:", filename);
            },

            undefined,

            () => {

                console.warn(
                    "Cloud fallback used:",
                    filename
                );
            }
        );

        return texture;
    }

    // ==========================================
    // STARS
    // ==========================================

    const starGeometry = new THREE.BufferGeometry();
    const starPositions = [];

    for (let i = 0; i < 6000; i++) {

        starPositions.push(
            (Math.random() - 0.5) * 220,
            (Math.random() - 0.5) * 150,
            (Math.random() - 0.5) * 180
        );
    }

    starGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(starPositions, 3)
    );

    const stars = new THREE.Points(
        starGeometry,

        new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.11,
            transparent: true,
            opacity: 0.85
        })
    );

    scene.add(stars);

    // ==========================================
    // SUN - BRIGHT SURFACE
    // ==========================================

    const sun = new THREE.Mesh(

        new THREE.SphereGeometry(1.8, 192, 192),

        new THREE.MeshBasicMaterial({
            map: loadTexture("8k_sun.jpg", "sun"),
            color: 0xffffff
        })
    );

    scene.add(sun);

    // SUN CORONA
    const corona = new THREE.Group();
    scene.add(corona);

    [
        [2.02, 0xff3000, 0.28],
        [2.25, 0xff5500, 0.21],
        [2.5, 0xff8500, 0.14],
        [2.8, 0xffb52d, 0.08],
        [3.1, 0xffd36a, 0.035]
    ].forEach(([size, color, opacity]) => {

        const glow = new THREE.Mesh(

            new THREE.SphereGeometry(size, 96, 96),

            new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity,
                side: THREE.BackSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );

        corona.add(glow);
    });

    // SOLAR FLARES
    const solarFlares = [];

    for (let i = 0; i < 28; i++) {

        const angle = (i / 28) * Math.PI * 2;

        const height = 0.25 + Math.random() * 0.65;

        const start = new THREE.Vector3(
            Math.cos(angle) * 1.75,
            Math.sin(angle) * 1.75,
            0
        );

        const middle = new THREE.Vector3(
            Math.cos(angle) * (2.1 + height),
            Math.sin(angle) * (2.1 + height),
            0.05
        );

        const end = new THREE.Vector3(
            Math.cos(angle + 0.25) * 1.75,
            Math.sin(angle + 0.25) * 1.75,
            0
        );

        const curve = new THREE.QuadraticBezierCurve3(
            start, middle, end
        );

        const flare = new THREE.Mesh(

            new THREE.TubeGeometry(
                curve, 40, 0.025, 8, false
            ),

            new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0xff5200 : 0xffc044,
                transparent: true,
                opacity: 0.8,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );

        corona.add(flare);
        solarFlares.push(flare);
    }

    // ==========================================
    // PLANET ORBITS
    // ==========================================

    function createOrbit(radius) {

        const orbit = new THREE.Mesh(

            new THREE.RingGeometry(
                radius - 0.009,
                radius + 0.009,
                256
            ),

            new THREE.MeshBasicMaterial({
                color: 0x68748d,
                transparent: true,
                opacity: 0.22,
                side: THREE.DoubleSide
            })
        );

        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
    }

    // ==========================================
    // SATURN RING TEXTURE
    // ==========================================

    function createSaturnRingTexture() {

        const canvas = document.createElement("canvas");
        canvas.width = 2048;
        canvas.height = 64;

        const ctx = canvas.getContext("2d");

        const gradient = ctx.createLinearGradient(
            0, 0, 2048, 0
        );

        gradient.addColorStop(0, "#77664e");
        gradient.addColorStop(0.15, "#e0d0a8");
        gradient.addColorStop(0.3, "#a18d6c");
        gradient.addColorStop(0.45, "#eee2c5");
        gradient.addColorStop(0.6, "#827052");
        gradient.addColorStop(0.8, "#d6c39a");
        gradient.addColorStop(1, "#9d8760");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 2048, 64);

        return new THREE.CanvasTexture(canvas);
    }

    const saturnRingTexture = createSaturnRingTexture();
    saturnRingTexture.encoding = THREE.sRGBEncoding;

    const saturnRingAlpha = loadAlphaTexture(
        "8k_saturn_ring_alpha.png"
    );

    // ==========================================
    // PLANET DATA
    // ==========================================

    const planets = [

        {
            type: "mercury",
            texture: "8k_mercury.jpg",
            distance: 2.15,
            size: 0.23,
            speed: 0.018
        },

        {
            type: "venus",
            texture: "8k_venus_surface.jpg",
            distance: 2.85,
            size: 0.34,
            speed: 0.014
        },

        {
            type: "earth",
            texture: "8k_earth_daymap.jpg",
            distance: 3.65,
            size: 0.39,
            speed: 0.011
        },

        {
            type: "mars",
            texture: "8k_mars.jpg",
            distance: 4.55,
            size: 0.30,
            speed: 0.009
        },

        {
            type: "jupiter",
            texture: "8k_jupiter.jpg",
            distance: 6.15,
            size: 0.88,
            speed: 0.005
        },

        {
            type: "saturn",
            texture: "8k_saturn.jpg",
            distance: 7.85,
            size: 0.75,
            speed: 0.0035
        },

        {
            type: "uranus",
            texture: "2k_uranus.jpg",
            distance: 9.55,
            size: 0.55,
            speed: 0.0025
        },

        {
            type: "neptune",
            texture: "2k_neptune.jpg",
            distance: 11.25,
            size: 0.55,
            speed: 0.0018
        }

    ];

    const orbitGroups = [];

    // ==========================================
    // CREATE PLANETS
    // ==========================================

    function createPlanet(config) {

        createOrbit(config.distance);

        const orbitGroup = new THREE.Group();
        scene.add(orbitGroup);

        const geometry = new THREE.SphereGeometry(
            config.size,
            192,
            192
        );

        const material = new THREE.MeshStandardMaterial({

            map: loadTexture(
                config.texture,
                config.type
            ),

            roughness: 0.9,
            metalness: 0

        });

        const planet = new THREE.Mesh(
            geometry,
            material
        );

        planet.position.x = config.distance;

        orbitGroup.add(planet);

        // EARTH CLOUDS
        let clouds = null;

        if (config.type === "earth") {

            clouds = new THREE.Mesh(

                new THREE.SphereGeometry(
                    config.size * 1.018,
                    192,
                    192
                ),

                new THREE.MeshStandardMaterial({

                    color: 0xffffff,

                    alphaMap: loadAlphaTexture(
                        "8k_earth_clouds.jpg"
                    ),

                    transparent: true,
                    opacity: 0.95,
                    roughness: 1,
                    depthWrite: false

                })
            );

            planet.add(clouds);

            // EARTH ATMOSPHERE
            const atmosphere = new THREE.Mesh(

                new THREE.SphereGeometry(
                    config.size * 1.07,
                    128,
                    128
                ),

                new THREE.MeshBasicMaterial({

                    color: 0x398fff,
                    transparent: true,
                    opacity: 0.15,
                    side: THREE.BackSide,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false

                })
            );

            planet.add(atmosphere);
        }

        // VENUS CLOUD LAYER
        let venusClouds = null;

        if (config.type === "venus") {

            venusClouds = new THREE.Mesh(

                new THREE.SphereGeometry(
                    config.size * 1.025,
                    128,
                    128
                ),

                new THREE.MeshStandardMaterial({

                    color: 0xe6bd78,

                    alphaMap: loadAlphaTexture(
                        "4k_venus_atmosphere.jpg"
                    ),

                    transparent: true,
                    opacity: 0.9,
                    roughness: 1,
                    depthWrite: false

                })
            );

            planet.add(venusClouds);
        }

        // SATURN RINGS
        if (config.type === "saturn") {

            const ring = new THREE.Mesh(

                new THREE.RingGeometry(
                    config.size * 1.3,
                    config.size * 2.65,
                    256
                ),

                new THREE.MeshStandardMaterial({

                    map: saturnRingTexture,
                    alphaMap: saturnRingAlpha,

                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.95,
                    roughness: 1,
                    depthWrite: false

                })
            );

            ring.rotation.x = Math.PI / 2.3;

            planet.add(ring);
        }

        orbitGroups.push({

            group: orbitGroup,
            planet,
            clouds,
            venusClouds,
            speed: config.speed

        });
    }

    planets.forEach(createPlanet);

    // ==========================================
    // ANIMATION
    // ==========================================

    let animationTime = 0;

    function animate() {

        requestAnimationFrame(animate);

        animationTime += 0.025;

        orbitGroups.forEach(item => {

            item.group.rotation.y += item.speed;

            item.planet.rotation.y += 0.002;

            if (item.clouds) {
                item.clouds.rotation.y += 0.003;
            }

            if (item.venusClouds) {
                item.venusClouds.rotation.y += 0.0008;
            }

        });

        sun.rotation.y += 0.0015;

        corona.rotation.y += 0.0008;

        // FLAME ANIMATION
        solarFlares.forEach((flare, index) => {

            const pulse = Math.sin(
                animationTime * 1.8 + index * 0.7
            );

            flare.scale.y = 0.85 + (pulse + 1) * 0.13;

            flare.material.opacity =
                0.55 + (pulse + 1) * 0.15;
        });

        stars.rotation.y += 0.000025;

        renderer.render(scene, camera);
    }

    animate();

    // ==========================================
    // RESPONSIVE
    // ==========================================

    window.addEventListener("resize", () => {

        camera.aspect =
            window.innerWidth / window.innerHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, 2)
        );
    });

    console.log("REALISTIC SOLAR SYSTEM STARTED");
    console.log("Earth clouds and solar flares enabled.");

};

threeScript.onerror = () => {

    console.error("Three.js could not load.");

};

document.head.appendChild(threeScript);
