// Global variables
let currentQRCode = null;
let currentQRColor = "#000000";
let qrHistory = JSON.parse(localStorage.getItem('qrHistory')) || [];

// DOM Elements
const inputText = document.getElementById('inputText');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');
const qrcodeElement = document.getElementById('qrcode');
const qrControls = document.getElementById('qrControls');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const colorBlue = document.getElementById('colorBlue');
const colorGreen = document.getElementById('colorGreen');
const colorRed = document.getElementById('colorRed');
const colorBlack = document.getElementById('colorBlack');

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize with saved history only
    if (qrHistory.length > 0) {
        updateHistoryDisplay();
    }
});

generateBtn.addEventListener('click', generateQRCode);
downloadBtn.addEventListener('click', downloadQRCode);
clearBtn.addEventListener('click', clearQRCode);

// Color change event listeners
colorBlue.addEventListener('click', () => changeQRColor('#2575fc'));
colorGreen.addEventListener('click', () => changeQRColor('#2ecc71'));
colorRed.addEventListener('click', () => changeQRColor('#e74c3c'));
colorBlack.addEventListener('click', () => changeQRColor('#000000'));

// Enter key event for input field
inputText.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        generateQRCode();
    }
});

// Functions
function generateQRCode() {
    const userInput = inputText.value.trim();
    
    if (!userInput) {
        showNotification("Please enter some text or URL to generate a QR code!", "error");
        inputText.focus();
        return;
    }
    
    // Validate URL format if it looks like a URL
    if (userInput.includes('.') && !userInput.startsWith('http')) {
        // Suggest adding http:// prefix
        if (confirm("It looks like you entered a URL. Would you like to add 'https://' prefix?")) {
            inputText.value = 'https://' + userInput;
            generateQRCode();
            return;
        }
    }
    
    // Clear previous QR code
    qrcodeElement.innerHTML = "";
    
    // Create QR code with options
    currentQRCode = new QRCode(qrcodeElement, {
        text: userInput,
        width: 256,
        height: 256,
        colorDark: currentQRColor,
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });
    
    // Show controls and enable download button
    qrControls.style.display = "flex";
    downloadBtn.disabled = false;
    
    // Add to history
    addToHistory(userInput);
    
    // Show success notification
    showNotification("QR code generated successfully!", "success");
}

function changeQRColor(color) {
    currentQRColor = color;
    
    // Regenerate QR code with new color if one exists
    const userInput = inputText.value.trim();
    if (userInput && currentQRCode) {
        qrcodeElement.innerHTML = "";
        
        currentQRCode = new QRCode(qrcodeElement, {
            text: userInput,
            width: 256,
            height: 256,
            colorDark: currentQRColor,
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
        
        // Update history with new color
        updateCurrentHistoryItem();
    }
}

function downloadQRCode() {
    if (!currentQRCode) {
        showNotification("Please generate a QR code first!", "error");
        return;
    }
    
    const canvas = document.querySelector("#qrcode canvas");
    if (!canvas) {
        showNotification("QR code not found. Please generate a new one.", "error");
        return;
    }
    
    // Get user input for filename
    const userInput = inputText.value.trim();
    let fileName = "QR-Code";
    
    if (userInput) {
        // Create a safe filename from user input
        const cleanInput = userInput
            .replace(/^https?:\/\//, '')
            .replace(/[^a-z0-9]/gi, '-')
            .toLowerCase()
            .substring(0, 20);
        
        fileName = cleanInput || "QR-Code";
    }
    
    fileName += `-${Date.now()}.png`;
    
    // Create a temporary link to download the image
    const link = document.createElement("a");
    link.download = fileName;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success notification
    showNotification(`QR code downloaded as "${fileName}"`, "success");
}

function clearQRCode() {
    if (currentQRCode && !confirm("Are you sure you want to clear the current QR code?")) {
        return;
    }
    
    qrcodeElement.innerHTML = `
        <div class="placeholder">
            <i class="fas fa-qrcode"></i>
            <h3>Your QR Code Will Appear Here</h3>
            <p>Enter text above and click "Generate QR Code"</p>
        </div>`;
    
    qrControls.style.display = "none";
    downloadBtn.disabled = true;
    currentQRCode = null;
    
    // Clear input
    inputText.value = "";
    inputText.focus();
    
    showNotification("QR code cleared.", "info");
}

function addToHistory(text) {
    // Create a data URL for the QR code
    const canvas = document.querySelector("#qrcode canvas");
    if (!canvas) return;
    
    const dataURL = canvas.toDataURL("image/png");
    
    // Add to history array (limit to last 10)
    qrHistory.unshift({
        text: text.length > 30 ? text.substring(0, 30) + "..." : text,
        fullText: text,
        dataURL: dataURL,
        timestamp: new Date().toLocaleString(),
        color: currentQRColor
    });
    
    if (qrHistory.length > 10) {
        qrHistory = qrHistory.slice(0, 10);
    }
    
    // Save to localStorage
    localStorage.setItem('qrHistory', JSON.stringify(qrHistory));
    
    // Update history display
    updateHistoryDisplay();
}

function updateCurrentHistoryItem() {
    if (qrHistory.length === 0) return;
    
    const canvas = document.querySelector("#qrcode canvas");
    if (!canvas) return;
    
    const dataURL = canvas.toDataURL("image/png");
    
    // Update the most recent history item
    qrHistory[0].dataURL = dataURL;
    qrHistory[0].color = currentQRColor;
    
    // Save to localStorage
    localStorage.setItem('qrHistory', JSON.stringify(qrHistory));
    
    // Update history display
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    if (qrHistory.length === 0) {
        historyList.innerHTML = '<div class="empty-history"><p>No QR codes generated yet. Create your first one above!</p></div>';
        historySection.style.display = "block";
        return;
    }
    
    historyList.innerHTML = "";
    
    qrHistory.forEach((item) => {
        const historyItem = document.createElement("div");
        historyItem.className = "history-item";
        historyItem.innerHTML = `
            <img src="${item.dataURL}" alt="QR Code">
            <p>${item.text}</p>
            <small>${item.timestamp}</small>
        `;
        
        historyItem.addEventListener("click", () => {
            inputText.value = item.fullText;
            currentQRColor = item.color || "#000000";
            
            // Update active color button
            updateActiveColorButton();
            
            generateQRCode();
        });
        
        historyList.appendChild(historyItem);
    });
    
    historySection.style.display = "block";
}

function updateActiveColorButton() {
    // Remove active class from all color buttons
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.classList.remove('active-color');
    });
    
    // Add active class to current color button
    let activeBtn;
    switch(currentQRColor) {
        case '#2575fc':
            activeBtn = colorBlue;
            break;
        case '#2ecc71':
            activeBtn = colorGreen;
            break;
        case '#e74c3c':
            activeBtn = colorRed;
            break;
        default:
            activeBtn = colorBlack;
    }
    
    if (activeBtn) {
        activeBtn.classList.add('active-color');
        activeBtn.style.backgroundColor = '#d1d8e0';
    }
}

function showNotification(message, type = "info") {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles for notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background-color: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        .active-color {
            background-color: #d1d8e0 !important;
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}