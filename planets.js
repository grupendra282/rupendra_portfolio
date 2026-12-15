
/* =====================================================
   REALISTIC SOLAR SYSTEM - FINAL PORTFOLIO VERSION
   Close Planets | Detailed Textures | Earth Clouds
   Bright Sun | Solar Flares | High Quality Rendering
===================================================== */

const threeScript = document.createElement("script");
threeScript.src = "https://unpkg.com/three@0.128.0/build/three.min.js";

threeScript.onload = () => {

    const THREE = window.THREE;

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

    // ==========================================
    // SCENE
    // ==========================================

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02030a);

    // ==========================================
    // CAMERA - CLOSER VIEW
    // ==========================================

    const camera = new THREE.PerspectiveCamera(
        48,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 10, 17);
    camera.lookAt(0, 0, 0);

    // ==========================================
    // HIGH QUALITY RENDERER
    // ==========================================

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;

    renderer.domElement.className = "real-space-canvas";
    document.body.prepend(renderer.domElement);

    const maxAnisotropy =
        renderer.capabilities.getMaxAnisotropy();

    // ==========================================
    // LIGHTING
    // ==========================================

    scene.add(
        new THREE.AmbientLight(0xffffff, 0.65)
    );

    const sunLight = new THREE.PointLight(
        0xffd6a0,
        5,
        120
    );

    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // ==========================================
    // PROCEDURAL FALLBACK TEXTURES
    // Used only when an image fails to load
    // ==========================================

    function createFallbackTexture(type) {

        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        const palettes = {
            sun: ["#ff3b00", "#ff9b00", "#ffe66b"],
            mercury: ["#55504b", "#a39a8e", "#d0c4b5"],
            venus: ["#8f5722", "#d9a64b", "#f5d99a"],
            earth: ["#063c8d", "#1385b5", "#3b9b54"],
            mars: ["#702b16", "#c45b32", "#e99a62"],
            jupiter: ["#8a5434", "#d8b38b", "#f3e2c4"],
            saturn: ["#94734a", "#d9bd87", "#f1dfb5"],
            uranus: ["#328c9b", "#72c9d3", "#b3e9e9"],
            neptune: ["#092f88", "#1765c4", "#579de8"]
        };

        const colors = palettes[type] || palettes.mercury;

        const gradient = ctx.createLinearGradient(
            0, 0, 0, canvas.height
        );

        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(0.5, colors[1]);
        gradient.addColorStop(1, colors[2]);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Surface detail
        for (let i = 0; i < 1800; i++) {

            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const radius = Math.random() * 12 + 2;

            ctx.globalAlpha = Math.random() * 0.22;

            ctx.fillStyle =
                Math.random() > 0.5 ? "#ffffff" : "#24140c";

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Jupiter and Saturn bands
        if (type === "jupiter" || type === "saturn") {

            for (let y = 0; y < canvas.height; y += 22) {

                ctx.globalAlpha = 0.18;
                ctx.fillStyle =
                    y % 44 === 0 ? "#ffffff" : "#4a2415";

                ctx.fillRect(0, y, canvas.width, 10);
            }
        }

        // Sun bright hot regions
        if (type === "sun") {

            for (let i = 0; i < 100; i++) {

                const x = Math.random() * canvas.width;
                const y = Math.random() * canvas.height;

                const glow = ctx.createRadialGradient(
                    x, y, 1, x, y, 55
                );

                glow.addColorStop(0, "#fff5a0");
                glow.addColorStop(0.4, "#ff9d00");
                glow.addColorStop(1, "transparent");

                ctx.globalAlpha = 0.8;
                ctx.fillStyle = glow;
                ctx.fillRect(x - 55, y - 55, 110, 110);
            }
        }

        ctx.globalAlpha = 1;

        const texture = new THREE.CanvasTexture(canvas);
        texture.encoding = THREE.sRGBEncoding;
        texture.anisotropy = maxAnisotropy;

        return texture;
    }

    // ==========================================
    // TEXTURE LOADER WITH FALLBACK
    // ==========================================

    const textureLoader = new THREE.TextureLoader();

    function loadTexture(filename, fallbackType) {

        const fallback = createFallbackTexture(fallbackType);

        const texture = textureLoader.load(
            "./textures/" + filename,

            loadedTexture => {

                loadedTexture.encoding = THREE.sRGBEncoding;
                loadedTexture.anisotropy = maxAnisotropy;
                loadedTexture.generateMipmaps = true;
                loadedTexture.minFilter =
                    THREE.LinearMipmapLinearFilter;

                console.log("Texture loaded:", filename);
            },

            undefined,

            () => {

                console.warn(
                    "Using fallback texture:",
                    filename
                );
            }
        );

        texture.encoding = THREE.sRGBEncoding;
        texture.anisotropy = maxAnisotropy;

        // Fallback appears immediately until image loads
        texture.image = fallback.image;

        return texture;
    }

    function loadAlphaTexture(filename) {

        const fallbackCanvas = document.createElement("canvas");
        fallbackCanvas.width = 1024;
        fallbackCanvas.height = 512;

        const ctx = fallbackCanvas.getContext("2d");

        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, 1024, 512);

        for (let i = 0; i < 1500; i++) {

            const x = Math.random() * 1024;
            const y = Math.random() * 512;

            ctx.globalAlpha = Math.random() * 0.8;

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.ellipse(
                x, y,
                Math.random() * 30 + 5,
                Math.random() * 9 + 2,
                0, 0, Math.PI * 2
            );
            ctx.fill();
        }

        ctx.globalAlpha = 1;

        const fallback = new THREE.CanvasTexture(fallbackCanvas);

        const texture = textureLoader.load(
            "./textures/" + filename,

            loadedTexture => {
                loadedTexture.anisotropy = maxAnisotropy;
                console.log("Alpha texture loaded:", filename);
            },

            undefined,

            () => {
                console.warn("Using cloud fallback:", filename);
            }
        );

        texture.image = fallbackCanvas;
        texture.anisotropy = maxAnisotropy;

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
        new THREE.Float32BufferAttribute(
            starPositions,
            3
        )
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
    // SUN - BRIGHT AND DETAILED
    // ==========================================

    const sun = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 192, 192),

        new THREE.MeshBasicMaterial({
            map: loadTexture("8k_sun.jpg", "sun"),
            color: 0xffffff
        })
    );

    scene.add(sun);

    // SUN GLOW
    const corona = new THREE.Group();
    scene.add(corona);

    [
        [2.0, 0xff3300, 0.32],
        [2.25, 0xff6000, 0.23],
        [2.55, 0xff9000, 0.14],
        [2.9, 0xffbd35, 0.07],
        [3.3, 0xffd66b, 0.025]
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

    // SUN FLARES
    const solarFlares = [];

    for (let i = 0; i < 24; i++) {

        const angle = (i / 24) * Math.PI * 2;

        const height = 0.35 + Math.random() * 0.9;

        const start = new THREE.Vector3(
            Math.cos(angle) * 1.72,
            Math.sin(angle) * 1.72,
            0
        );

        const middle = new THREE.Vector3(
            Math.cos(angle) * (2.05 + height),
            Math.sin(angle) * (2.05 + height),
            0.08
        );

        const end = new THREE.Vector3(
            Math.cos(angle + 0.28) * 1.72,
            Math.sin(angle + 0.28) * 1.72,
            0
        );

        const curve = new THREE.QuadraticBezierCurve3(
            start,
            middle,
            end
        );

        const flare = new THREE.Mesh(
            new THREE.TubeGeometry(
                curve,
                40,
                0.025,
                8,
                false
            ),

            new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0xff6200 : 0xffc044,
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
    // ORBIT SETTINGS
    // ==========================================

    const ORBIT_SPACING = 0.55;

    function createOrbit(radius) {

        const orbit = new THREE.Mesh(
            new THREE.RingGeometry(
                radius - 0.012,
                radius + 0.012,
                256
            ),

            new THREE.MeshBasicMaterial({
                color: 0x68748d,
                transparent: true,
                opacity: 0.23,
                side: THREE.DoubleSide
            })
        );

        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
    }

    // ==========================================
    // ORIGINAL PLANET DATA
    // ==========================================

    const planets = [

        {
            type: "mercury",
            texture: "8k_mercury.jpg",
            distance: 2.5,
            size: 0.23,
            speed: 0.018
        },

        {
            type: "venus",
            texture: "8k_venus_surface.jpg",
            distance: 3.5,
            size: 0.34,
            speed: 0.014
        },

        {
            type: "earth",
            texture: "8k_earth_daymap.jpg",
            distance: 4.7,
            size: 0.39,
            speed: 0.011
        },

        {
            type: "mars",
            texture: "8k_mars.jpg",
            distance: 5.9,
            size: 0.30,
            speed: 0.009
        },

        {
            type: "jupiter",
            texture: "8k_jupiter.jpg",
            distance: 7.6,
            size: 0.88,
            speed: 0.005
        },

        {
            type: "saturn",
            texture: "8k_saturn.jpg",
            distance: 9.5,
            size: 0.75,
            speed: 0.0035
        },

        {
            type: "uranus",
            texture: "2k_uranus.jpg",
            distance: 11.4,
            size: 0.55,
            speed: 0.0025
        },

        {
            type: "neptune",
            texture: "2k_neptune.jpg",
            distance: 13.2,
            size: 0.55,
            speed: 0.0018
        }

    ];

    const orbitGroups = [];

    // ==========================================
    // CREATE PLANETS
    // ==========================================

    function createPlanet(config) {

        const distance = config.distance * ORBIT_SPACING;

        createOrbit(distance);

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

            roughness: 0.88,
            metalness: 0

        });

        const planet = new THREE.Mesh(
            geometry,
            material
        );

        planet.position.x = distance;
        orbitGroup.add(planet);

        // EARTH
        let clouds = null;
        let atmosphere = null;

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

            atmosphere = new THREE.Mesh(
                new THREE.SphereGeometry(
                    config.size * 1.07,
                    128,
                    128
                ),

                new THREE.MeshBasicMaterial({

                    color: 0x318fff,
                    transparent: true,
                    opacity: 0.16,
                    side: THREE.BackSide,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false

                })
            );

            planet.add(atmosphere);
        }

        // VENUS CLOUDS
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
                    opacity: 0.85,
                    roughness: 1,
                    depthWrite: false

                })
            );

            planet.add(venusClouds);
        }

        // SATURN RINGS
        let saturnRing = null;

        if (config.type === "saturn") {

            saturnRing = new THREE.Mesh(

                new THREE.RingGeometry(
                    config.size * 1.3,
                    config.size * 2.65,
                    256
                ),

                new THREE.MeshStandardMaterial({

                    color: 0xffffff,

                    alphaMap: loadAlphaTexture(
                        "8k_saturn_ring_alpha.png"
                    ),

                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.95,
                    roughness: 1,
                    depthWrite: false

                })
            );

            saturnRing.rotation.x = Math.PI / 2.3;
            planet.add(saturnRing);
        }

        orbitGroups.push({

            group: orbitGroup,
            planet,
            clouds,
            atmosphere,
            venusClouds,
            saturnRing,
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

        // MOVING SOLAR FLARES
        solarFlares.forEach((flare, index) => {

            const pulse = Math.sin(
                animationTime + index * 0.7
            );

            flare.scale.y = 0.8 + (pulse + 1) * 0.16;

            flare.material.opacity =
                0.55 + (pulse + 1) * 0.15;
        });

        stars.rotation.y += 0.000025;

        renderer.render(scene, camera);
    }

    animate();

    // ==========================================
    // RESPONSIVE RESIZE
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

};

threeScript.onerror = () => {

    console.error("Three.js could not load.");

};

document.head.appendChild(threeScript);
