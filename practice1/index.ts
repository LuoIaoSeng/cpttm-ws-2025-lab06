const canvas = document.querySelector('#canvas')! as HTMLCanvasElement;
const toolbar = document.querySelector('.toolbar')! as HTMLDivElement;

const ctx = canvas.getContext('2d');

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width));
    const cssH = Math.max(1, Math.round(rect.height));

    const needResize = canvas.width !== cssW * dpr || canvas.height !== cssH * dpr;
    if (needResize) {
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    return {
        cssW, cssH, dpr
    }
}

resizeCanvas()

let objs: { type: string; x: number; y: number; w: number; h: number; }[] = []

document.querySelector('#export-png')!.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'canvas.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});

document.querySelector('#add-rect')!.addEventListener('click', () => {
    const rect = {
        type: 'rect',
        x: 100,
        y: 100,
        w: 200,
        h: 100
    }
    objs.push(rect);
})

document.querySelector('#add-circle')!.addEventListener('click', () => {
    const circle = {
        type: 'circle',
        x: 500,
        y: 100,
        w: 100,
        h: 100
    }
    objs.push(circle);
})

let isDragging = false;
let draggingObj: { type: string; x: number; y: number; w: number; h: number; } | null = null;

let rectscale: string | null = null

canvas.addEventListener('mousedown', (e) => {
    const x = e.clientX;
    const y = e.clientY - toolbar.offsetHeight;

    let index = -1

    if (draggingObj && draggingObj.type === 'rect') {
        if (x >= draggingObj!.x - 5 && x <= draggingObj!.x + 5 &&
            y >= draggingObj!.y - 5 && y <= draggingObj!.y + 5) {
            rectscale = 'tl'
            return;
        } else if (x >= draggingObj!.x + draggingObj!.w - 5 && x <= draggingObj!.x + draggingObj!.w + 5 &&
            y >= draggingObj!.y - 5 && y <= draggingObj!.y + 5) {
            rectscale = 'tr'
            return;
        } else if (x >= draggingObj!.x - 5 && x <= draggingObj!.x + 5 &&
            y >= draggingObj!.y + draggingObj!.h - 5 && y <= draggingObj!.y + draggingObj!.h + 5) {
            rectscale = 'bl'
            return;
        } else if (x >= draggingObj!.x + draggingObj!.w - 5 && x <= draggingObj!.x + draggingObj!.w + 5 &&
            y >= draggingObj!.y + draggingObj!.h - 5 && y <= draggingObj!.y + draggingObj!.h + 5) {
            rectscale = 'br'
            return;
        }
    }
    for (let i = objs.length - 1; i >= 0; i--) {
        const obj = objs[i];
        if (obj.type === 'rect') {
            if (x >= obj.x && x <= obj.x + obj.w && y >= obj.y && y <= obj.y + obj.h) {
                draggingObj = obj;
                index = i;
                draggingObj.x = x - draggingObj.w / 2;
                draggingObj.y = y - draggingObj.h / 2;
                isDragging = true;
                break;
            }
        } else if (obj.type === 'circle') {
            const centerX = obj.x + obj.w / 2;
            const centerY = obj.y + obj.h / 2;
            const radius = obj.w / 2;
            const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
            if (dist <= radius) {
                draggingObj = obj;
                index = i;
                draggingObj.x = x - draggingObj.w / 2;
                draggingObj.y = y - draggingObj.h / 2;
                isDragging = true;
                break;
            }
        }
    }

    if (index !== -1) {
        objs = objs.filter((_o, i) => i !== index);
        objs.push(draggingObj!);
    } else {
        isDragging = false;
        draggingObj = null;
    }

})

canvas.addEventListener('mousemove', (e) => {

    const { x, y } = { x: e.clientX, y: e.clientY - toolbar.offsetHeight };

    if (rectscale && draggingObj) {
        const dx = x - draggingObj.x
        const dy = y - draggingObj.y
        switch (rectscale) {
            case 'tl':
                if (dx > 0) {
                    draggingObj!.x = x
                    const tw = draggingObj!.w - dx
                    draggingObj!.w = Math.max(tw, 50)
                } else {
                    draggingObj!.x = x
                    draggingObj!.w += -dx
                }
                if (dy > 0) {
                    draggingObj!.y = y
                    const th = draggingObj!.h - dy
                    draggingObj!.h = Math.max(th, 50)
                } else {
                    draggingObj!.y = y
                    draggingObj!.h += -dy
                }
                break;
            case 'tr':
                if (x > draggingObj!.x + draggingObj!.w) {
                    draggingObj!.w += x - draggingObj!.w - draggingObj!.x
                } else {
                    draggingObj!.w = Math.max(x - draggingObj!.x, 50)
                }
                if (dy > 0) {
                    draggingObj!.y = y
                    const th = draggingObj!.h - dy
                    draggingObj!.h = Math.max(th, 50)
                } else {
                    draggingObj!.y = y
                    draggingObj!.h += -dy
                }
                break;
            case 'bl':
                if (dx > 0) {
                    draggingObj!.x = x
                    const tw = draggingObj!.w - dx
                    draggingObj!.w = Math.max(tw, 50)
                } else {
                    draggingObj!.x = x
                    draggingObj!.w += -dx
                }
                if (y - (draggingObj!.y + draggingObj!.h) > 0) {
                    draggingObj!.h += dy - draggingObj.h
                } else {
                    const th = y - draggingObj!.y
                    draggingObj!.h = Math.max(th, 50)
                }
                break;
            case 'br':
                if (x > draggingObj!.x + draggingObj!.w) {
                    draggingObj!.w += x - draggingObj!.w - draggingObj!.x
                } else {
                    draggingObj!.w = Math.max(x - draggingObj!.x, 50)
                }
                if (y - (draggingObj!.y + draggingObj!.h) > 0) {
                    draggingObj!.h += dy - draggingObj.h
                } else {
                    const th = y - draggingObj!.y
                    draggingObj!.h = Math.max(th, 50)
                }
                break;
        }
    } else if (isDragging && draggingObj) {
        const x = e.clientX;
        const y = e.clientY - toolbar.offsetHeight;
        if (draggingObj.type === 'rect') {
            draggingObj.x = x - draggingObj.w / 2;
            draggingObj.y = y - draggingObj.h / 2;
        } else if (draggingObj.type === 'circle') {
            draggingObj.x = x - draggingObj.w / 2;
            draggingObj.y = y - draggingObj.h / 2;
        }
    }
})

canvas.addEventListener('mouseup', () => {
    if (isDragging) {
        isDragging = false;
    }
    if (rectscale !== null) {
        rectscale = null
    }
})

function draw() {
    ctx!.fillStyle = '#151829';
    ctx!.fillRect(0, 0, canvas.width, canvas.height);

    objs.forEach(obj => {
        if (obj.type === 'rect') {
            ctx!.strokeStyle = '#223c79';
            ctx!.lineWidth = 5;
            ctx!.strokeRect(obj.x, obj.y, obj.w, obj.h);
            ctx!.fillStyle = '#92c5fc';
            ctx!.fillRect(obj.x, obj.y, obj.w, obj.h);
        } else if (obj.type === 'circle') {
            ctx!.fillStyle = '#fde689';
            ctx!.strokeStyle = '#824719';
            ctx!.lineWidth = 5;
            ctx!.beginPath();
            ctx!.arc(obj.x + obj.w / 2, obj.y + obj.h / 2, obj.w / 2, 0, Math.PI * 2);
            ctx!.stroke();
            ctx!.fillStyle = '#fde689';
            ctx!.beginPath();
            ctx!.arc(obj.x + obj.w / 2, obj.y + obj.h / 2, obj.w / 2, 0, Math.PI * 2);
            ctx!.fill();
        }
    })

    if (draggingObj?.type === 'rect') {
        ctx!.setLineDash([6]);
        ctx!.strokeStyle = '#6ccd91';
        ctx!.lineWidth = 5;
        ctx!.strokeRect(draggingObj.x, draggingObj.y, draggingObj.w, draggingObj.h);
        ctx!.fillStyle = '#ffffff';
        ctx!.setLineDash([0]);
        ctx!.lineWidth = 2;
        ctx!.fillRect(draggingObj.x - 5, draggingObj.y - 5, 10, 10);
        ctx!.strokeRect(draggingObj.x - 5, draggingObj.y - 5, 10, 10);

        ctx!.fillRect(draggingObj.x + draggingObj.w - 5, draggingObj.y - 5, 10, 10);
        ctx!.strokeRect(draggingObj.x + draggingObj.w - 5, draggingObj.y - 5, 10, 10);

        ctx!.fillRect(draggingObj.x - 5, draggingObj.y + draggingObj.h - 5, 10, 10);
        ctx!.strokeRect(draggingObj.x - 5, draggingObj.y + draggingObj.h - 5, 10, 10);

        ctx!.fillRect(draggingObj.x + draggingObj.w - 5, draggingObj.y + draggingObj.h - 5, 10, 10);
        ctx!.strokeRect(draggingObj.x + draggingObj.w - 5, draggingObj.y + draggingObj.h - 5, 10, 10);
    }

    requestAnimationFrame(draw);
}

requestAnimationFrame(draw)
