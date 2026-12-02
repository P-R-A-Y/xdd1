window.addEventListener('load', () => {
    dragElement.style.left = `${(document.documentElement.clientWidth - dragElement.offsetWidth) / window.innerWidth * 100}%`;
    dragElement.style.top = `${(document.documentElement.clientHeight - dragElement.offsetHeight) / window.innerHeight*100}%`;
});

const dragElement = document.getElementById('dragme');
let isDragging = false;
let offsetX, offsetY;

'mousedown touchstart'.split(" ").forEach((eventType) => {
    dragElement.addEventListener(eventType, (e) => {
        e.preventDefault();
        isDragging = true;
        
        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;
        
        offsetX = clientX - dragElement.getBoundingClientRect().left;
        offsetY = clientY - dragElement.getBoundingClientRect().top;
        dragElement.style.cursor = 'grabbing';
    });
});

'mousemove touchmove'.split(" ").forEach((eventType) => {
    document.addEventListener(eventType, (e) => {
        if (!isDragging) return;
        e.preventDefault();

        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;

        const x = clientX - offsetX;
        const y = clientY - offsetY;

        const maxX = window.innerWidth - dragElement.offsetWidth;
        const maxY = window.innerHeight - dragElement.offsetHeight;

        dragElement.style.left = Math.min(Math.max(0, x), maxX) / window.innerWidth * 100 + '%';
        dragElement.style.top = Math.min(Math.max(0, y), maxY) / window.innerHeight * 100 + '%';
    }, { 
        passive: false
    });
});

'mouseup touchend touchcancel'.split(" ").forEach((eventType) => {
    document.addEventListener(eventType, (e) => {
        isDragging = false;
        dragElement.style.cursor = 'grab';
    });
});