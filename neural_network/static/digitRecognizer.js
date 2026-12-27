class DigitRecognizer {
    async recognizeDigit(pixels) {
        const response = await fetch('http://localhost:5000/recognize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            mode: 'cors',
            body: JSON.stringify({ image: pixels })
        });

        return response.json();
    }

    async trainModel() {
        const response = await fetch('http://localhost:5000/train', {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        return response.json();
    }
}
