function updateTimer() {
    PERCENTAGE = Math.min(100, (new Date() - new Date("2026-07-02")) / (new Date("2026-07-14") - new Date("2026-07-02")) * 100);
    document.getElementsByClassName("landing-task-statusbar-bar")[0].style.width = `${PERCENTAGE}%`;
    document.getElementsByClassName("task-percent")[0].innerHTML = `Выполнено: ${PERCENTAGE.toFixed(5).replace(".00000","")}%`;
    setTimeout(updateTimer, 1000);
}

//updateTimer();



async function LHWebringRandom() {
    const response = await fetch('https://brain.melonking.net/flood?bilge=false&info=true&path=/free/software/flood', {
        method: 'GET',
        headers: { "accept": "*/*" },
        body: null
    });
    const data = await response.json();
    const member = Math.floor(Math.random() * Object.keys(data.info.members).length);
    if (Object.keys(data.info.members)[member] === "melonking.net" || Object.keys(data.info.members)[member] === "pray-xdd.ru") {
        LHWebringRandom();
        return;
    }
    link(Object.values(data.info.members)[member].proto  +  "//"  +  Object.keys(data.info.members)[member]  +  Object.values(data.info.members)[member].path);
}






let hasFallen = false;
let scrollTimer = null;
let allowed = true;
const element = document.getElementsByClassName('the-end6161661')[0];

function createSmokeParticles(element, count = null, topposel, leftel) {
    if (!element) return;

    const particleCount = count || Math.floor(Math.random() * 18) + 8;
    
    const rect = element.getBoundingClientRect();
    const offsetX = window.scrollX || window.pageXOffset;
    const offsetY = window.scrollY || window.pageYOffset;

    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.top = topposel - rect.height * 2.5 + 'px';
    container.style.left = '5vw;';
    container.style.width = '95vw';
    container.style.height = rect.height * 2 + 'px';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '10000';
    document.body.appendChild(container);

    for (let i = 0; i < particleCount; i++) {
        const lifetime = 5 + Math.random() * 15;
        
        const posX = rect.left + Math.random() * rect.width;
        const posY = rect.top + Math.random() * rect.height;
        
        const size = 15 + Math.random() * 45;
        
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.left = (posX - size / 2) + 'px';
        particle.style.top = (posY - size / 2) + 'px';
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.borderRadius = '50%';
        particle.style.background = 'radial-gradient(circle, rgba(200, 200, 200, 0.7) 0%, rgba(150, 150, 150, 0.3) 40%, rgba(100, 100, 100, 0) 100%)';
        particle.style.opacity = '0.8';
        particle.style.transform = 'scale(0.5)';
        particle.style.pointerEvents = 'none';
        particle.style.filter = 'blur(2px)';
        particle.style.willChange = 'transform, opacity';
        
        const angle = Math.random() * Math.PI * 2;
        const distance = 30 + Math.random() * 80;
        const dx = Math.cos(angle) * distance;
        const dy = -Math.sin(Math.abs(Math.sin(angle))) * distance * 1.2;
        
        const delay = Math.random() * 2;
        
        container.appendChild(particle);
        
        const startTime = performance.now() + delay * 1000;
        let startPosX = posX;
        let startPosY = posY;
        let currentScale = 0.5;
        let currentOpacity = 0.8;
        
        function animateParticle(timestamp) {
            const elapsed = (timestamp - startTime) / 1000;
            
            if (elapsed < 0) {
                requestAnimationFrame(animateParticle);
                return;
            }
            
            const progress = Math.min(1, elapsed / lifetime);
            
            const easedProgress = 1 - Math.pow(1 - progress, 2);
            
            const currentX = startPosX + dx * easedProgress;
            const currentY = startPosY + dy * easedProgress - (easedProgress * 40);
            
            const scale = 0.5 + easedProgress * 2.5;
            
            const opacity = 0.8 * (1 - Math.pow(easedProgress, 1.5));
            
            const rotation = Math.random() * 360 * easedProgress;
            
            particle.style.left = (currentX - particle.offsetWidth / 2) + 'px';
            particle.style.top = (currentY - particle.offsetHeight / 2) + 'px';
            particle.style.transform = `scale(${scale}) rotate(${rotation}deg)`;
            particle.style.opacity = Math.max(0, opacity);
            particle.style.filter = `blur(${2 + easedProgress * 4}px)`;
            
            if (progress < 1) {
                requestAnimationFrame(animateParticle);
            } else {
                if (particle.parentNode) {
                    particle.remove();
                }
            }
        }
        
        requestAnimationFrame(animateParticle);
    }
    
    setTimeout(() => {
        if (container.parentNode) {
            container.remove();
        }
    }, 25000);
}


function isElementFullyInViewport(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const vw = window.innerWidth || document.documentElement.clientWidth;

    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= vh &&
        rect.right <= vw
    );
}

function getBottomPosition() {
    return Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.offsetHeight,
        document.body.clientHeight,
        document.documentElement.clientHeight
    );
}


function triggerFall() {
    if (hasFallen) return;
    hasFallen = true;
    

    const rect = element.getBoundingClientRect();
    let toppos = rect.top + rect.height * 2;
    console.log(rect.top, element.offsetHeight);
    //element.style = `top: ${rect.top}px; left: ${rect.left}px; width: ${rect.width}px; position: absolute;`;
    element.style.position = 'absolute';
    element.style.top = toppos + 'px';
    element.style.left = rect.left + 'px';
    element.style.width = rect.width + 'px';
    element.style.zIndex = "9999";

    const parent = element.parentNode;

    const placeholder = document.createElement('div');
    placeholder.style.width = rect.width + 'px';
    placeholder.style.height = rect.height + 'px';
    placeholder.style.visibility = 'hidden';
    placeholder.style.pointerEvents = 'none';
    placeholder.style.display = 'inline-block';
    placeholder.style.flexShrink = '0';

    parent.insertBefore(placeholder, element);

    let bottompos = getBottomPosition();
    let velocity = 0;
    let falled = false;
    
    function applyGravity() {
        velocity -= 0.08;
        velocity *= 0.9800000190734863;
    }

    setInterval(() => {
        if (!falled) {
            applyGravity();
            toppos -= velocity * 1.5;
            //const currentProgress = startTop - toppos;
            //norm = Math.min(1, Math.max(0, currentProgress / totalDistance));
            if (toppos+rect.height > bottompos) {
                falled = true;
                toppos = bottompos - rect.height;
                element.style.transform = `rotate3d(0, 0, 1, 6deg)`;
                createSmokeParticles(element, 50, toppos, element.style.left);
            }
            element.style.top = toppos + 'px';
        }
    }, 10);
}


function handleScroll() {
    if (!allowed) return;
    if (hasFallen) return;

    if (isElementFullyInViewport(element)) {
        if (scrollTimer === null) {
            scrollTimer = setTimeout(() => {
                triggerFall();
                scrollTimer = null;
            }, 600);
        }
    } else {
        if (scrollTimer !== null) {
            clearTimeout(scrollTimer);
            scrollTimer = null;
        }
    }
}


window.addEventListener('scroll', handleScroll);
handleScroll();