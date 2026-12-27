class DrawingCanvas {
    constructor() {
        this.canvas = document.getElementById('drawingCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.initCanvas();
        this.setupEventListeners();
    }

    initCanvas() {
        this.logicalWidth = 50;
        this.logicalHeight = 50;
        const displaySize = 500;
        
        this.canvas.width = displaySize;
        this.canvas.height = displaySize;
        
        // Очищаем canvas белым цветом
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Настраиваем контекст рисования
        this.ctx.fillStyle = 'black';
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.brushSize = displaySize / this.logicalWidth * 1.5; // Физический размер кисти
        this.ctx.lineWidth = this.brushSize;
        this.lastX = 0;
        this.lastY = 0;
        this.isDrawing = false;
        this.scaleFactor = displaySize / this.logicalWidth; // Коэффициент масштабирования
    }

    setupEventListeners() {
        // Desktop events
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));

        // Touch events
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        this.canvas.addEventListener('touchend', this.stopDrawing.bind(this));

        // Controls
        document.getElementById('brushSize').addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
            document.getElementById('brushSizeValue').textContent = this.brushSize;
            this.ctx.lineWidth = this.brushSize;
        });
    }

    startDrawing(e) {
        this.isDrawing = true;
        const pos = this.getPosition(e);
        this.lastX = pos.x * this.scaleFactor;
        this.lastY = pos.y * this.scaleFactor;
    }

    draw(e) {
        if (!this.isDrawing) return;
        
        e.preventDefault();
        const pos = this.getPosition(e);
        const physicalX = pos.x * this.scaleFactor;
        const physicalY = pos.y * this.scaleFactor;
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(physicalX, physicalY);
        this.ctx.stroke();
        
        this.lastX = physicalX;
        this.lastY = physicalY;
    }

    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.startDrawing(mouseEvent);
    }

    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.draw(mouseEvent);
    }

    stopDrawing() {
        this.isDrawing = false;
    }

    getPosition(e) {
        const rect = this.canvas.getBoundingClientRect();
        const physicalX = e.clientX - rect.left;
        const physicalY = e.clientY - rect.top;
        
        return {
            x: (physicalX / rect.width) * this.logicalWidth,
            y: (physicalY / rect.height) * this.logicalHeight
        };
    }

    clearCanvas() {
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = 'black';
    }

    hasDrawing() {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data;
        for (let i = 0; i < imageData.length; i += 4) {
            if (imageData[i] > 0) return true;
        }
        return false;
    }

    getPixels() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 28;
        tempCanvas.height = 28;
        const tempCtx = tempCanvas.getContext('2d');

        tempCtx.drawImage(this.canvas, 0, 0, 28, 28);

        const imgData = tempCtx.getImageData(0, 0, 28, 28).data;
        const pixels = [];

        for (let i = 0; i < imgData.length; i += 4) {

            const value = imgData[i];
            pixels.push((255 - value) / 255);
        }

        return pixels;
    }
}
