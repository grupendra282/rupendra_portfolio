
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.className = "real-space-canvas";

    document.body.prepend(renderer.domElement);



    scene.add(
        new THREE.AmbientLight(0xffffff, 0.4)
    );

    const sunLight = new THREE.PointLight(
        0xffffff,
        3.5,
        180
    );

    sunLight.position.set(0, 0, 0);
    sunLight.castShadow = true;

    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;

    scene.add(sunLight);


    const textureLoader = new THREE.TextureLoader();

    function loadTexture(filename) {

        const path = new URL(
            filename,
            document.baseURI
        ).href;

        const texture = textureLoader.load(
            path,
            () => console.log("Loaded:", filename),
            undefined,
            () => console.error("Texture missing:", filename)
        );

        texture.encoding = THREE.sRGBEncoding;

        return texture;
    }


    function createMercuryTexture() {

        const canvas = document.createElement("canvas");

        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#77736d";
        ctx.fillRect(0, 0, 1024, 512);

      
        for (let i = 0; i < 18000; i++) {

            const x = Math.random() * 1024;
            const y = Math.random() * 512;
            const r = Math.random() * 3 + 0.5;

            ctx.fillStyle =
                Math.random() > 0.5
                    ? "rgba(35,32,29,0.18)"
                    : "rgba(225,218,204,0.15)";

            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }


        for (let i = 0; i < 180; i++) {

            const x = Math.random() * 1024;
            const y = Math.random() * 512;
            const r = Math.random() * 17 + 3;

            const gradient = ctx.createRadialGradient(
                x - r * 0.2,
                y - r * 0.2,
                1,
                x,
                y,
                r
            );

            gradient.addColorStop(0, "#494641");
            gradient.addColorStop(0.7, "#77716a");
            gradient.addColorStop(1, "#aaa398");

            ctx.fillStyle = gradient;

            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);

        texture.encoding = THREE.sRGBEncoding;

        return texture;
    }

  

    function createCloudTexture() {

        const canvas = document.createElement("canvas");

        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        ctx.clearRect(0, 0, 1024, 512);

        for (let i = 0; i < 500; i++) {

            const x = Math.random() * 1024;
            const y = Math.random() * 512;

            const r = Math.random() * 30 + 8;

            const gradient = ctx.createRadialGradient(
                x, y, 1,
                x, y, r
            );

            gradient.addColorStop(
                0,
                "rgba(255,255,255,0.8)"
            );

            gradient.addColorStop(
                1,
                "rgba(255,255,255,0)"
            );

            ctx.fillStyle = gradient;

            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);

        texture.encoding = THREE.sRGBEncoding;

        return texture;
    }

    const mercuryTexture = createMercuryTexture();
    const cloudTexture = createCloudTexture();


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
            opacity: 0.8
        })
    );

    scene.add(stars);

   

    const sun = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 128, 128),

        new THREE.MeshBasicMaterial({
            map: loadTexture("8k_sun.jpg")
        })
    );

    scene.add(sun);


    const corona = new THREE.Group();

    scene.add(corona);

    [
        [2.1, 0xff4500, 0.24],
        [2.4, 0xff7600, 0.15],
        [2.8, 0xffa52a, 0.08]

    ].forEach(([size, color, opacity]) => {

        const glow = new THREE.Mesh(
            new THREE.SphereGeometry(size, 64, 64),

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

    

    function createSaturnRingTexture() {

        const canvas = document.createElement("canvas");

        canvas.width = 1024;
        canvas.height = 64;

        const ctx = canvas.getContext("2d");

        const gradient = ctx.createLinearGradient(
            0, 0, 1024, 0
        );

        gradient.addColorStop(0, "#77664e");
        gradient.addColorStop(0.15, "#e0d0a8");
        gradient.addColorStop(0.3, "#a18d6c");
        gradient.addColorStop(0.45, "#eee2c5");
        gradient.addColorStop(0.6, "#827052");
        gradient.addColorStop(0.8, "#d6c39a");
        gradient.addColorStop(1, "#9d8760");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1024, 64);

        const texture = new THREE.CanvasTexture(canvas);

        texture.encoding = THREE.sRGBEncoding;

        return texture;
    }

    const saturnRingTexture = createSaturnRingTexture();


    const planets = [

        {
            type: "mercury",
            texture: null,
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

        createOrbit(config.distance);

        const orbitGroup = new THREE.Group();

        scene.add(orbitGroup);

        const geometry = new THREE.SphereGeometry(
            config.size,
            128,
            128
        );


        let material;

        if (config.type === "mercury") {

            material = new THREE.MeshStandardMaterial({

                map: mercuryTexture,

                roughness: 1,

                metalness: 0

            });

        } else {

            material = new THREE.MeshStandardMaterial({

                map: loadTexture(config.texture),

                roughness: 0.95,

                metalness: 0

            });

        }

        const planet = new THREE.Mesh(
            geometry,
            material
        );

        planet.position.x = config.distance;

        planet.castShadow = true;
        planet.receiveShadow = true;

        orbitGroup.add(planet);


        let clouds = null;

        if (config.type === "earth") {

            clouds = new THREE.Mesh(
                new THREE.SphereGeometry(
                    config.size * 1.015,
                    96,
                    96
                ),

                new THREE.MeshBasicMaterial({

                    map: cloudTexture,

                    transparent: true,

                    opacity: 0.30,

                    depthWrite: false

                })
            );

            planet.add(clouds);

            const atmosphere = new THREE.Mesh(
                new THREE.SphereGeometry(
                    config.size * 1.06,
                    64,
                    64
                ),

                new THREE.MeshBasicMaterial({
                    color: 0x4c9fff,
                    transparent: true,
                    opacity: 0.09,
                    side: THREE.BackSide,
                    depthWrite: false
                })
            );

            planet.add(atmosphere);

        }

     
        if (config.type === "venus") {

            const venusClouds = new THREE.Mesh(
                new THREE.SphereGeometry(
                    config.size * 1.025,
                    96,
                    96
                ),

                new THREE.MeshBasicMaterial({

                    map: cloudTexture,

                    color: 0xe6c18b,

                    transparent: true,

                    opacity: 0.22,

                    depthWrite: false

                })
            );

            planet.add(venusClouds);

        }

        

        if (config.type === "saturn") {

            const ring = new THREE.Mesh(
                new THREE.RingGeometry(
                    config.size * 1.3,
                    config.size * 2.65,
                    256
                ),

                new THREE.MeshStandardMaterial({

                    map: saturnRingTexture,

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

            planet: planet,

            clouds: clouds,

            speed: config.speed

        });

    }

  

    planets.forEach(createPlanet);

    
    function animate() {

        requestAnimationFrame(animate);

        orbitGroups.forEach(item => {

            item.group.rotation.y += item.speed;

            item.planet.rotation.y += 0.002;

            if (item.clouds) {
                item.clouds.rotation.y += 0.003;
            }

        });

        sun.rotation.y += 0.0015;

        corona.rotation.y += 0.0005;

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
            Math.min(window.devicePixelRatio, 2)
        );

    });

};

threeScript.onerror = () => {

    console.error("Three.js could not load.");

};

document.head.appendChild(threeScript);
