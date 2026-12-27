class DigitRecognitionPage {
    constructor() {
        this.drawingCanvas = new DrawingCanvas();
        this.digitRecognizer = new DigitRecognizer();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('clearBtn').addEventListener('click', this.handleClearClick.bind(this));
        document.getElementById('recognizeBtn').addEventListener('click', this.handleRecognizeClick.bind(this));
        document.getElementById('trainBtn').addEventListener('click', this.handleTrainClick.bind(this));
    }

    handleClearClick() {
        this.drawingCanvas.clearCanvas();
        document.getElementById('prediction').textContent = '—';
        document.getElementById('confidenceValue').textContent = '0%';
        document.querySelector('.confidence-fill').style.width = '0%';
        document.getElementById('probabilities').innerHTML = '';
    }

    // ???????????
    

    async handleRecognizeClick() {
        try {
            
            const pixels = this.drawingCanvas.getPixels();

            console.log('Pixel vector:', pixels);
            console.log('Vector length:', pixels.length);

            const result = await this.digitRecognizer.recognizeDigit(pixels);
            this.updatePredictionUI(result);
        } catch (error) {
            console.error('Ошибка распознавания:', error);
            alert('Ошибка соединения с сервером. Убедитесь, что сервер запущен.');
        }
    }

    async handleTrainClick() {
        try {
            const trainBtn = document.getElementById('trainBtn');
            trainBtn.disabled = true;
            trainBtn.textContent = 'Обучение...';
            
            const result = await this.digitRecognizer.trainModel();
            console.log('Обучение завершено:', result);
            alert(`Модель обучена! Точность: ${(result.accuracy * 100).toFixed(1)}%`);
        } catch (error) {
            console.error('Ошибка обучения:', error);
            alert('Ошибка при обучении модели: ' + error.message);
        } finally {
            const trainBtn = document.getElementById('trainBtn');
            trainBtn.disabled = false;
            trainBtn.textContent = 'Обучить модель';
        }
    }

    updatePredictionUI(result) {
    if (!result || !result.probabilities) {
        console.error('Некорректный ответ сервера:', result);
        alert('Ошибка обработки результата');
        return;
    }
    document.getElementById('prediction').textContent = result.prediction;
    const confidencePercent = Math.round(result.confidence * 100);
    document.getElementById('confidenceValue').textContent = `${confidencePercent}%`;
    document.querySelector('.confidence-fill').style.width = `${confidencePercent}%`;
    
    const container = document.getElementById('probabilities');
    container.innerHTML = '';
    
    result.probabilities.forEach((prob, digit) => {
        const probPercent = Math.round(prob * 100);
        const item = document.createElement('div');
        item.className = 'probability-item';
        item.innerHTML = `
            <div class="probability-digit">${digit}</div>
            <div class="probability-bar">
                <div class="probability-fill" style="width: ${probPercent}%"></div>
            </div>
            <div class="probability-value">${probPercent}%</div>
        `;
        container.appendChild(item);
    });
}
}

document.addEventListener('DOMContentLoaded', () => {
    new DigitRecognitionPage();
});