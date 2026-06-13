/**
 * IF Enterprises — Three.js Hero Scene
 * Creates an animated 3D particle + geometry scene behind the hero section.
 */

(function () {
    'use strict';

    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    // Ensure THREE is loaded
    if (typeof THREE === 'undefined') {
        console.warn('Three.js not loaded — skipping hero scene.');
        return;
    }

    // ==========================================
    // Scene Setup
    // ==========================================
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // ==========================================
    // Lights
    // ==========================================
    const ambientLight = new THREE.AmbientLight(0x7c3aed, 0.3);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xa78bfa, 1, 100);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xc084fc, 0.5, 100);
    pointLight2.position.set(-5, -3, 3);
    scene.add(pointLight2);

    // ==========================================
    // Color Palette
    // ==========================================
    const palette = [0x7c3aed, 0xa78bfa, 0xc084fc, 0x6d28d9, 0x8b5cf6];

    // ==========================================
    // Floating Shapes
    // ==========================================
    const shapes = [];
    const shapeCount = 22;

    for (let i = 0; i < shapeCount; i++) {
        let geometry;
        const shapeType = Math.random();

        if (shapeType < 0.4) {
            // Icosahedron
            const radius = 0.3 + Math.random() * 0.5;
            geometry = new THREE.IcosahedronGeometry(radius, 0);
        } else if (shapeType < 0.75) {
            // Octahedron
            const radius = 0.3 + Math.random() * 0.4;
            geometry = new THREE.OctahedronGeometry(radius, 0);
        } else {
            // TorusKnot
            geometry = new THREE.TorusKnotGeometry(0.3, 0.1, 64, 16);
        }

        const color = palette[Math.floor(Math.random() * palette.length)];
        const isWireframe = Math.random() < 0.3;

        const material = new THREE.MeshPhongMaterial({
            color: color,
            transparent: true,
            opacity: 0.3 + Math.random() * 0.4,
            wireframe: isWireframe,
            shininess: 80,
        });

        const mesh = new THREE.Mesh(geometry, material);

        // Random position
        const posX = (Math.random() - 0.5) * 30; // -15 to 15
        const posY = (Math.random() - 0.5) * 20; // -10 to 10
        const posZ = -10 + Math.random() * 15; // -10 to 5

        mesh.position.set(posX, posY, posZ);
        mesh.rotation.set(
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2
        );

        scene.add(mesh);

        shapes.push({
            mesh: mesh,
            initialY: posY,
            rotSpeedX: (Math.random() - 0.5) * 0.02,
            rotSpeedY: (Math.random() - 0.5) * 0.02,
            floatSpeed: 0.3 + Math.random() * 0.7,
            floatOffset: Math.random() * Math.PI * 2,
        });
    }

    // ==========================================
    // Star Particles
    // ==========================================
    const particleCount = 200;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 8 + Math.random() * 20;

        particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        particlePositions[i * 3 + 2] = r * Math.cos(phi);
    }

    particleGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(particlePositions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
        color: 0xa78bfa,
        size: 0.05,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true,
    });

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);

    // ==========================================
    // Mouse Tracking (for subtle parallax)
    // ==========================================
    let mouseX = 0;
    let mouseY = 0;
    let targetCameraX = 0;
    let targetCameraY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1; // -1 to 1
        mouseY = (e.clientY / window.innerHeight) * 2 - 1; // -1 to 1
    });

    // ==========================================
    // Animation Loop
    // ==========================================
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        // Animate shapes
        shapes.forEach((shape) => {
            shape.mesh.rotation.x += shape.rotSpeedX * 0.3;
            shape.mesh.rotation.y += shape.rotSpeedY * 0.5;

            // Floating effect
            shape.mesh.position.y =
                shape.initialY +
                Math.sin(elapsed * shape.floatSpeed + shape.floatOffset) * 0.5;
        });

        // Slowly rotate particle system
        particleSystem.rotation.y += 0.0003;
        particleSystem.rotation.x += 0.0001;

        // Subtle camera parallax following mouse
        targetCameraX = mouseX * 0.5;
        targetCameraY = -mouseY * 0.3;

        camera.position.x += (targetCameraX - camera.position.x) * 0.02;
        camera.position.y += (targetCameraY - camera.position.y) * 0.02;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    animate();

    // ==========================================
    // Resize Handler
    // ==========================================
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
})();
