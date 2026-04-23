
// Set up a signature pad on a canvas element
export const setupSignaturePad = (canvas: HTMLCanvasElement, onCleanup?: () => void): (() => void) => {
  if (!canvas) {
    console.error('Canvas element not found');
    return () => {};
  }

  // Get the canvas context
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Canvas context not available');
    return () => {};
  }

  // Fix for high-DPI displays
  const resizeCanvas = () => {
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const rect = canvas.getBoundingClientRect();
    
    // Set canvas dimensions considering device pixel ratio
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    
    // Scale context for high-DPI displays
    ctx.scale(ratio, ratio);
    
    // Reset drawing styles after resize
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000';
  };
  
  // Initial setup
  resizeCanvas();
  
  // Handle window resize
  window.addEventListener('resize', resizeCanvas);
  
  // Drawing state
  let isDrawing = false;
  let lastX = 0;
  let lastY = 0;
  let hasDrawnSomething = false; // Track if user has drawn something
  
  // Helper for getting correct coordinates
  const getCoordinates = (event: MouseEvent | TouchEvent): { x: number, y: number } => {
    let clientX: number;
    let clientY: number;
    
    if ('touches' in event) {
      // Touch event
      if (event.touches.length === 0) {
        // This can happen during touchend
        return { x: lastX, y: lastY };
      }
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      // Mouse event
      clientX = event.clientX;
      clientY = event.clientY;
    }
    
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    return { x, y };
  };
  
  // Drawing functions
  const startDrawing = (event: MouseEvent | TouchEvent) => {
    event.preventDefault();
    isDrawing = true;
    const { x, y } = getCoordinates(event);
    lastX = x;
    lastY = y;
    
    // Start a new path at the point where the user started drawing
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y);
    ctx.stroke();
    
    hasDrawnSomething = true; // User has started drawing
  };
  
  const draw = (event: MouseEvent | TouchEvent) => {
    if (!isDrawing) return;
    event.preventDefault();
    
    const { x, y } = getCoordinates(event);
    
    // Only draw if the cursor has actually moved
    if (x !== lastX || y !== lastY) {
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
      
      lastX = x;
      lastY = y;
      hasDrawnSomething = true; // User has drawn something
    }
  };
  
  const stopDrawing = () => {
    isDrawing = false;
  };
  
  // Add event listeners using a common function
  const addEventListeners = () => {
    // Mouse events
    canvas.addEventListener('mousedown', startDrawing, { passive: false });
    canvas.addEventListener('mousemove', draw, { passive: false });
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // Touch events
    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);
    canvas.addEventListener('touchcancel', stopDrawing);
  };
  
  // Remove event listeners
  const removeEventListeners = () => {
    canvas.removeEventListener('mousedown', startDrawing);
    canvas.removeEventListener('mousemove', draw);
    canvas.removeEventListener('mouseup', stopDrawing);
    canvas.removeEventListener('mouseout', stopDrawing);
    
    canvas.removeEventListener('touchstart', startDrawing);
    canvas.removeEventListener('touchmove', draw);
    canvas.removeEventListener('touchend', stopDrawing);
    canvas.removeEventListener('touchcancel', stopDrawing);
  };
  
  // Add event listeners
  addEventListeners();
  
  // Return a cleanup function to remove event listeners
  return () => {
    try {
      removeEventListeners();
      window.removeEventListener('resize', resizeCanvas);
      
      if (onCleanup) {
        onCleanup();
      }
    } catch (error) {
      console.error('Error cleaning up signature pad:', error);
    }
  };
};

// Clear the signature pad
export const clearSignaturePad = (canvas: HTMLCanvasElement) => {
  if (!canvas) {
    console.error('Canvas element not found');
    return;
  }
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Canvas context not available');
    return;
  }
  
  // Clear the entire canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
};

// Check if the signature pad is empty using improved detection
export const isSignatureEmpty = (canvas: HTMLCanvasElement): boolean => {
  if (!canvas) {
    console.error('Canvas element not found');
    return true;
  }
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Canvas context not available');
    return true;
  }
  
  try {
    // Get the canvas image data
    const pixelData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    
    // Check if all pixels are transparent (alpha = 0)
    // We only check alpha channel (every 4th value in the array)
    for (let i = 3; i < pixelData.length; i += 4) {
      if (pixelData[i] > 0) {
        return false; // Found non-transparent pixel
      }
    }
    
    return true; // All pixels are transparent
  } catch (error) {
    console.error('Error checking if signature is empty:', error);
    // Default to empty if there's an error
    return true;
  }
};

// Get the signature as a data URL with better error handling
export const getSignatureDataURL = (canvas: HTMLCanvasElement): string => {
  if (!canvas) {
    console.error('Canvas element not found');
    return '';
  }
  
  try {
    // Use canvas toDataURL method to get the signature as a data URL
    // Use PNG for better quality
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error converting signature to data URL:', error);
    return '';
  }
};

// Utility to force redraw of a signature - useful for mobile devices
export const redrawSignature = (canvas: HTMLCanvasElement, dataURL: string): void => {
  if (!canvas) {
    console.error('Canvas element not found');
    return;
  }
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Canvas context not available');
    return;
  }
  
  try {
    // Create a new image from the data URL
    const img = new Image();
    img.onload = () => {
      // Clear the canvas first
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Draw the image on the canvas
      ctx.drawImage(img, 0, 0);
    };
    img.src = dataURL;
  } catch (error) {
    console.error('Error redrawing signature:', error);
  }
};
