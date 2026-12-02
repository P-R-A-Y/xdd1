document.body.addEventListener('click', (e) => {
    const image = e.target.closest('.zoomable');
    if (image) {
        e.stopPropagation();
        const windowImg = document.createElement("div");
        windowImg.classList.add("windowImg-block");

        const zoomedImage = document.createElement("img");
        zoomedImage.src = image.src;
        zoomedImage.classList.add("windowImg-image");
        
        windowImg.append(zoomedImage);
        document.body.append(windowImg);
    }
});

document.body.addEventListener('click', (e) => {
    const windowImg = e.target.closest('.windowImg-block');
    if (windowImg) {
        windowImg.remove();
        e.stopPropagation();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const activeWindow = document.querySelector('.windowImg-block');
        if (activeWindow) activeWindow.remove();
    }
});