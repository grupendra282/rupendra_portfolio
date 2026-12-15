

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


    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02030a);

    const camera = new THREE.PerspectiveCamera(
        48,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 16, 25);
    camera.lookAt(0, 0, 0);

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
        Math.min(window.devicePixelRatio || 1, 2.5)
    );

    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    renderer.domElement.className = "real-space-canvas";
    document.body.prepend(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));

    const sunLight = new THREE.PointLight(
        0xffffff,
        4,
        180
    );

    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const textureLoader = new THREE.TextureLoader();

    const maxAnisotropy =
        renderer.capabilities.getMaxAnisotropy();

    function loadTexture(filename) {

        const texture = textureLoader.load(
            "./textures/" + filename,

            () => {
                console.log("Texture loaded:", filename);
            },

            undefined,

            () => {
                console.error("Missing texture:", filename);
            }
        );

        texture.encoding = THREE.sRGBEncoding;
        texture.anisotropy = maxAnisotropy;
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;

        return texture;
    }

    function loadAlphaTexture(filename) {

        const texture = textureLoader.load(
            "./textures/" + filename,

            () => {
                console.log("Alpha texture loaded:", filename);
            },

            undefined,

            () => {
                console.error("Missing alpha texture:", filename);
            }
        );

        texture.anisotropy = maxAnisotropy;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;

        return texture;
    }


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
            opacity: 0.85,
            sizeAttenuation: true
        })
    );

    scene.add(stars);

    const sun = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 192, 192),

        new THREE.MeshBasicMaterial({
            map: loadTexture("8k_sun.jpg")
        })
    );

    scene.add(sun);

    const corona = new THREE.Group();
    scene.add(corona);

    [
        [2.05, 0xff3500, 0.24],
        [2.3, 0xff6200, 0.15],
        [2.65, 0xff9500, 0.09],
        [3.0, 0xffbd48, 0.035]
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

    const solarFlares = [];

    for (let i = 0; i < 18; i++) {

        const angle = (i / 18) * Math.PI * 2;
        const height = 0.25 + Math.random() * 0.75;

        const start = new THREE.Vector3(
            Math.cos(angle) * 1.72,
            Math.sin(angle) * 1.72,
            0
        );

        const middle = new THREE.Vector3(
            Math.cos(angle) * (2.05 + height),
            Math.sin(angle) * (2.05 + height),
            0.12
        );

        const end = new THREE.Vector3(
            Math.cos(angle + 0.32) * 1.72,
            Math.sin(angle + 0.32) * 1.72,
            0
        );

        const curve = new THREE.QuadraticBezierCurve3(
            start,
            middle,
            end
        );

        const flare = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 32, 0.025, 8, false),

            new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0xff6a00 : 0xffc04d,
                transparent: true,
                opacity: 0.8,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );

        corona.add(flare);
        solarFlares.push(flare);
    }

    const ORBIT_SPACING = 0.82;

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
                opacity: 0.25,
                side: THREE.DoubleSide
            })
        );

        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
    }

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

        const surfaceTexture = loadTexture(config.texture);

        const material = new THREE.MeshStandardMaterial({

            map: surfaceTexture,
            roughness: 0.9,
            metalness: 0

        });

        const planet = new THREE.Mesh(
            geometry,
            material
        );

        planet.position.x = distance;
        orbitGroup.add(planet);

        if (config.type === "mercury") {

            planet.material.roughness = 1;
        }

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

                    color: 0x4c9fff,
                    transparent: true,
                    opacity: 0.13,
                    side: THREE.BackSide,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false

                })
            );

            planet.add(atmosphere);
        }
        if (config.type === "mars") {
            planet.material.roughness = 1;
        }

        
        if (config.type === "jupiter") {
            planet.material.roughness = 1;
        }
        if (config.type === "saturn") {

            const ring = new THREE.Mesh(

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

            ring.rotation.x = Math.PI / 2.3;
            planet.add(ring);
        }

        if (
            config.type === "uranus" ||
            config.type === "neptune"
        ) {

            planet.material.roughness = 0.85;
        }

        orbitGroups.push({

            group: orbitGroup,
            planet: planet,
            clouds: clouds,
            venusClouds: venusClouds,
            speed: config.speed

        });
    }

    planets.forEach(createPlanet);

    let animationTime = 0;

    function animate() {

        requestAnimationFrame(animate);

        animationTime += 0.01;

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

        corona.rotation.y += 0.0005;

       
        solarFlares.forEach((flare, index) => {

            const pulse = Math.sin(
                animationTime * 2 + index
            );

            flare.scale.y = 0.9 + pulse * 0.12;

            flare.material.opacity =
                0.65 + (pulse + 1) * 0.12;
        });

        stars.rotation.y += 0.000025;

        renderer.render(scene, camera);
    }

    animate();

    
    window.addEventListener("resize", () => {

        camera.aspect =
            window.innerWidth / window.innerHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, 2.5)
        );

    });

};

threeScript.onerror = () => {

    console.error("Three.js could not load.");

};

document.head.appendChild(threeScript);
