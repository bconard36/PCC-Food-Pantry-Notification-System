<<<<<<< HEAD
/**
 * Custom Image Editor Overlay for Quill.js
 * Enables 8-point drag-to-resize, exact dimension editing, and clean boundary clipping.
 */
document.addEventListener("DOMContentLoaded", () => {
    // 1. Setup Image Overlay UI
    const overlay = document.createElement('div');
    overlay.className = 'image-editor-overlay';
    overlay.style.display = 'none';

    // 8-Point Dots
    const positions = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
    positions.forEach(pos => {
        const dot = document.createElement('div');
        dot.className = `image-resize-dot dot-${pos}`;
        dot.dataset.dir = pos; // Store direction for drag logic
        overlay.appendChild(dot);
    });

    // Settings Button (Top Right Inside)
    const settingsBtn = document.createElement('div');
    settingsBtn.className = 'image-settings-btn';
    settingsBtn.title = "Exact Dimensions";
    settingsBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
    `;
    overlay.appendChild(settingsBtn);
    document.body.appendChild(overlay);

    // 2. Setup Dimension Modal UI
    const dimModalEl = document.createElement('div');
    dimModalEl.className = 'modal-overlay dimension-modal-overlay';
    dimModalEl.style.zIndex = '2500'; // Ensure it's above everything
    dimModalEl.innerHTML = `
        <div class="modal-content" style="width: 320px;">
            <div class="modal-header" style="padding: 12px 20px; background: #0080AA; color: white;">
                <span style="font-size: 1.2rem; font-weight: bold;">Image Dimensions</span>
                <span class="modal-close dim-close" style="cursor: pointer; font-size: 1.6rem; color: #fff;">&times;</span>
            </div>
            <div class="modal-body" style="height: auto; padding: 20px; background: #fff;">
                <div class="form-group" style="display: flex; flex-direction: column; gap: 8px;">
                    <label style="font-weight: bold; color: #374151; font-size: 0.9rem;">Width (px)</label>
                    <input type="number" id="dim-width" class="form-control" style="width: 100%; padding: 10px; border: 1px solid #D1D5DB; border-radius: 4px;">
                </div>
                <div class="form-group" style="display: flex; flex-direction: column; gap: 8px; margin-top: 15px;">
                    <label style="font-weight: bold; color: #374151; font-size: 0.9rem;">Height (px)</label>
                    <input type="number" id="dim-height" class="form-control" style="width: 100%; padding: 10px; border: 1px solid #D1D5DB; border-radius: 4px;">
                </div>
            </div>
            <div class="modal-footer" style="background: #F9FAFB; padding: 15px 20px; border-top: 1px solid #E5E7EB; display: flex; justify-content: flex-end; gap: 12px;">
                <button class="btn-modal-secondary dim-cancel" style="background: #fff; color: #0080AA; border: 2px solid #0080AA; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-weight: 600;">Cancel</button>
                <button class="btn-modal-primary dim-apply" style="background: #0080AA; color: #fff; border: 2px solid #0080AA; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-weight: 600;">Apply</button>
            </div>
        </div>
    `;
    document.body.appendChild(dimModalEl);

    // 3. Variables & Tracking
    let activeImage = null;
    let isResizing = false;
    let resizeDir = '';
    let startX, startY, startWidth, startHeight;

    // Constantly pins the overlay to the active image using requestAnimationFrame
    function updateOverlay() {
        if (!activeImage || isResizing === 'hide') {
            overlay.style.display = 'none';
            return;
        }
        
        const rect = activeImage.getBoundingClientRect();
        
        // Hide if the image is scrolled out of view or has zero dimensions
        if (rect.width === 0 && rect.height === 0) {
            overlay.style.display = 'none';
            return;
        }

        // CLIPPING FIX: Prevent lines/dots from bleeding out of the editor scroll area
        const qlEditor = activeImage.closest('.ql-editor');
        if (qlEditor) {
            const editorRect = qlEditor.getBoundingClientRect();
            
            // Calculate exact overlap (inset) needed to clip anything visually escaping the editor box
            const topInset = Math.max(0, editorRect.top - rect.top);
            const bottomInset = Math.max(0, rect.bottom - editorRect.bottom);
            const leftInset = Math.max(0, editorRect.left - rect.left);
            const rightInset = Math.max(0, rect.right - editorRect.right);

            overlay.style.clipPath = `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px)`;
        }

        overlay.style.display = 'block';
        overlay.style.top = `${rect.top + window.scrollY}px`;
        overlay.style.left = `${rect.left + window.scrollX}px`;
        overlay.style.width = `${rect.width}px`;
        overlay.style.height = `${rect.height}px`;

        requestAnimationFrame(updateOverlay);
    }

    // 4. Global Click Tracking
    document.addEventListener('click', (e) => {
        // If clicking an image inside a Quill editor
        if (e.target.tagName === 'IMG' && e.target.closest('.ql-editor')) {
            activeImage = e.target;
            updateOverlay();
        } 
        // Hide if clicking outside the image, overlay, and modal
        else if (
            !e.target.closest('.image-editor-overlay') && 
            !e.target.closest('.dimension-modal-overlay')
        ) {
            activeImage = null;
            overlay.style.display = 'none';
        }
    });

    // Handle Drag to Move Image (Native ContentEditable Drag)
    document.addEventListener('dragstart', (e) => {
        if (e.target === activeImage) {
            // Hide overlay while dragging the image to a new location
            activeImage = null;
            overlay.style.display = 'none';
        }
    });

    // 5. Drag to Resize Logic (8-Points)
    overlay.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('image-resize-dot') && activeImage) {
            isResizing = true;
            resizeDir = e.target.dataset.dir;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = activeImage.clientWidth;
            startHeight = activeImage.clientHeight;
            e.preventDefault(); // Prevents text selection
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (!isResizing || !activeImage) return;
        
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newWidth = startWidth;
        let newHeight = startHeight;
        const ratio = startHeight / startWidth;

        // Apply Free Stretching Math (N, S, E, W)
        if (resizeDir.includes('e')) newWidth = startWidth + dx;
        if (resizeDir.includes('w')) newWidth = startWidth - dx;
        if (resizeDir.includes('s')) newHeight = startHeight + dy;
        if (resizeDir.includes('n')) newHeight = startHeight - dy;

        // Apply Aspect Ratio Lock Math for Corners (NE, NW, SE, SW)
        if (['ne', 'nw', 'se', 'sw'].includes(resizeDir)) {
            // Pick the dominant axis of drag to dictate scale smoothly
            const isWidthDominant = Math.abs(newWidth - startWidth) > Math.abs(newHeight - startHeight);
            if (isWidthDominant) {
                newHeight = newWidth * ratio;
            } else {
                newWidth = newHeight / ratio;
            }
        }

        // Prevent image from going negative or 0
        newWidth = Math.max(20, newWidth);
        newHeight = Math.max(20, newHeight);

        applyDimensions(newWidth, newHeight);
        updateOverlay();
    });

    document.addEventListener('mouseup', () => {
        if (isResizing) {
            isResizing = false;
            resizeDir = '';
        }
    });

    // 6. Settings Button Click (Opens Dimension Modal)
    settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDimensionModal();
    });

    const dimWidth = document.getElementById('dim-width');
    const dimHeight = document.getElementById('dim-height');

    function openDimensionModal() {
        if (!activeImage) return;
        // Pre-fill current dimensions
        dimWidth.value = activeImage.clientWidth;
        dimHeight.value = activeImage.clientHeight;
        dimModalEl.style.display = 'flex';
    }

    // Smart Aspect Ratio Binding in inputs
    dimWidth.addEventListener('input', () => {
        if (!activeImage) return;
        const ratio = activeImage.clientHeight / activeImage.clientWidth;
        dimHeight.value = Math.round(dimWidth.value * ratio);
    });

    dimHeight.addEventListener('input', () => {
        if (!activeImage) return;
        const ratio = activeImage.clientWidth / activeImage.clientHeight;
        dimWidth.value = Math.round(dimHeight.value * ratio);
    });

    document.querySelector('.dim-close').addEventListener('click', () => dimModalEl.style.display = 'none');
    document.querySelector('.dim-cancel').addEventListener('click', () => dimModalEl.style.display = 'none');
    
    document.querySelector('.dim-apply').addEventListener('click', () => {
        if (activeImage) {
            applyDimensions(parseFloat(dimWidth.value), parseFloat(dimHeight.value));
        }
        dimModalEl.style.display = 'none';
    });

    // Helper: Apply attributes AND inline styles so Quill saves them
    function applyDimensions(w, h) {
        if (!activeImage) return;
        const cleanW = Math.round(w);
        const cleanH = Math.round(h);
        
        activeImage.style.width = `${cleanW}px`;
        activeImage.style.height = `${cleanH}px`;
        activeImage.setAttribute('width', cleanW);
        activeImage.setAttribute('height', cleanH);
    }
=======
/**
 * Custom Image Editor Overlay for Quill.js
 * Enables 8-point drag-to-resize, exact dimension editing, and clean boundary clipping.
 */
document.addEventListener("DOMContentLoaded", () => {
    // 1. Setup Image Overlay UI
    const overlay = document.createElement('div');
    overlay.className = 'image-editor-overlay';
    overlay.style.display = 'none';

    // 8-Point Dots
    const positions = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
    positions.forEach(pos => {
        const dot = document.createElement('div');
        dot.className = `image-resize-dot dot-${pos}`;
        dot.dataset.dir = pos; // Store direction for drag logic
        overlay.appendChild(dot);
    });

    // Settings Button (Top Right Inside)
    const settingsBtn = document.createElement('div');
    settingsBtn.className = 'image-settings-btn';
    settingsBtn.title = "Exact Dimensions";
    settingsBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
    `;
    overlay.appendChild(settingsBtn);
    document.body.appendChild(overlay);

    // 2. Setup Dimension Modal UI
    const dimModalEl = document.createElement('div');
    dimModalEl.className = 'modal-overlay dimension-modal-overlay';
    dimModalEl.style.zIndex = '2500'; // Ensure it's above everything
    dimModalEl.innerHTML = `
        <div class="modal-content" style="width: 320px;">
            <div class="modal-header" style="padding: 12px 20px; background: #0080AA; color: white;">
                <span style="font-size: 1.2rem; font-weight: bold;">Image Dimensions</span>
                <span class="modal-close dim-close" style="cursor: pointer; font-size: 1.6rem; color: #fff;">&times;</span>
            </div>
            <div class="modal-body" style="height: auto; padding: 20px; background: #fff;">
                <div class="form-group" style="display: flex; flex-direction: column; gap: 8px;">
                    <label style="font-weight: bold; color: #374151; font-size: 0.9rem;">Width (px)</label>
                    <input type="number" id="dim-width" class="form-control" style="width: 100%; padding: 10px; border: 1px solid #D1D5DB; border-radius: 4px;">
                </div>
                <div class="form-group" style="display: flex; flex-direction: column; gap: 8px; margin-top: 15px;">
                    <label style="font-weight: bold; color: #374151; font-size: 0.9rem;">Height (px)</label>
                    <input type="number" id="dim-height" class="form-control" style="width: 100%; padding: 10px; border: 1px solid #D1D5DB; border-radius: 4px;">
                </div>
            </div>
            <div class="modal-footer" style="background: #F9FAFB; padding: 15px 20px; border-top: 1px solid #E5E7EB; display: flex; justify-content: flex-end; gap: 12px;">
                <button class="btn-modal-secondary dim-cancel" style="background: #fff; color: #0080AA; border: 2px solid #0080AA; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-weight: 600;">Cancel</button>
                <button class="btn-modal-primary dim-apply" style="background: #0080AA; color: #fff; border: 2px solid #0080AA; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-weight: 600;">Apply</button>
            </div>
        </div>
    `;
    document.body.appendChild(dimModalEl);

    // 3. Variables & Tracking
    let activeImage = null;
    let isResizing = false;
    let resizeDir = '';
    let startX, startY, startWidth, startHeight;

    // Constantly pins the overlay to the active image using requestAnimationFrame
    function updateOverlay() {
        if (!activeImage || isResizing === 'hide') {
            overlay.style.display = 'none';
            return;
        }
        
        const rect = activeImage.getBoundingClientRect();
        
        // Hide if the image is scrolled out of view or has zero dimensions
        if (rect.width === 0 && rect.height === 0) {
            overlay.style.display = 'none';
            return;
        }

        // CLIPPING FIX: Prevent lines/dots from bleeding out of the editor scroll area
        const qlEditor = activeImage.closest('.ql-editor');
        if (qlEditor) {
            const editorRect = qlEditor.getBoundingClientRect();
            
            // Calculate exact overlap (inset) needed to clip anything visually escaping the editor box
            const topInset = Math.max(0, editorRect.top - rect.top);
            const bottomInset = Math.max(0, rect.bottom - editorRect.bottom);
            const leftInset = Math.max(0, editorRect.left - rect.left);
            const rightInset = Math.max(0, rect.right - editorRect.right);

            overlay.style.clipPath = `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px)`;
        }

        overlay.style.display = 'block';
        overlay.style.top = `${rect.top + window.scrollY}px`;
        overlay.style.left = `${rect.left + window.scrollX}px`;
        overlay.style.width = `${rect.width}px`;
        overlay.style.height = `${rect.height}px`;

        requestAnimationFrame(updateOverlay);
    }

    // 4. Global Click Tracking
    document.addEventListener('click', (e) => {
        // If clicking an image inside a Quill editor
        if (e.target.tagName === 'IMG' && e.target.closest('.ql-editor')) {
            activeImage = e.target;
            updateOverlay();
        } 
        // Hide if clicking outside the image, overlay, and modal
        else if (
            !e.target.closest('.image-editor-overlay') && 
            !e.target.closest('.dimension-modal-overlay')
        ) {
            activeImage = null;
            overlay.style.display = 'none';
        }
    });

    // Handle Drag to Move Image (Native ContentEditable Drag)
    document.addEventListener('dragstart', (e) => {
        if (e.target === activeImage) {
            // Hide overlay while dragging the image to a new location
            activeImage = null;
            overlay.style.display = 'none';
        }
    });

    // 5. Drag to Resize Logic (8-Points)
    overlay.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('image-resize-dot') && activeImage) {
            isResizing = true;
            resizeDir = e.target.dataset.dir;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = activeImage.clientWidth;
            startHeight = activeImage.clientHeight;
            e.preventDefault(); // Prevents text selection
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (!isResizing || !activeImage) return;
        
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newWidth = startWidth;
        let newHeight = startHeight;
        const ratio = startHeight / startWidth;

        // Apply Free Stretching Math (N, S, E, W)
        if (resizeDir.includes('e')) newWidth = startWidth + dx;
        if (resizeDir.includes('w')) newWidth = startWidth - dx;
        if (resizeDir.includes('s')) newHeight = startHeight + dy;
        if (resizeDir.includes('n')) newHeight = startHeight - dy;

        // Apply Aspect Ratio Lock Math for Corners (NE, NW, SE, SW)
        if (['ne', 'nw', 'se', 'sw'].includes(resizeDir)) {
            // Pick the dominant axis of drag to dictate scale smoothly
            const isWidthDominant = Math.abs(newWidth - startWidth) > Math.abs(newHeight - startHeight);
            if (isWidthDominant) {
                newHeight = newWidth * ratio;
            } else {
                newWidth = newHeight / ratio;
            }
        }

        // Prevent image from going negative or 0
        newWidth = Math.max(20, newWidth);
        newHeight = Math.max(20, newHeight);

        applyDimensions(newWidth, newHeight);
        updateOverlay();
    });

    document.addEventListener('mouseup', () => {
        if (isResizing) {
            isResizing = false;
            resizeDir = '';
        }
    });

    // 6. Settings Button Click (Opens Dimension Modal)
    settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDimensionModal();
    });

    const dimWidth = document.getElementById('dim-width');
    const dimHeight = document.getElementById('dim-height');

    function openDimensionModal() {
        if (!activeImage) return;
        // Pre-fill current dimensions
        dimWidth.value = activeImage.clientWidth;
        dimHeight.value = activeImage.clientHeight;
        dimModalEl.style.display = 'flex';
    }

    // Smart Aspect Ratio Binding in inputs
    dimWidth.addEventListener('input', () => {
        if (!activeImage) return;
        const ratio = activeImage.clientHeight / activeImage.clientWidth;
        dimHeight.value = Math.round(dimWidth.value * ratio);
    });

    dimHeight.addEventListener('input', () => {
        if (!activeImage) return;
        const ratio = activeImage.clientWidth / activeImage.clientHeight;
        dimWidth.value = Math.round(dimHeight.value * ratio);
    });

    document.querySelector('.dim-close').addEventListener('click', () => dimModalEl.style.display = 'none');
    document.querySelector('.dim-cancel').addEventListener('click', () => dimModalEl.style.display = 'none');
    
    document.querySelector('.dim-apply').addEventListener('click', () => {
        if (activeImage) {
            applyDimensions(parseFloat(dimWidth.value), parseFloat(dimHeight.value));
        }
        dimModalEl.style.display = 'none';
    });

    // Helper: Apply attributes AND inline styles so Quill saves them
    function applyDimensions(w, h) {
        if (!activeImage) return;
        const cleanW = Math.round(w);
        const cleanH = Math.round(h);
        
        activeImage.style.width = `${cleanW}px`;
        activeImage.style.height = `${cleanH}px`;
        activeImage.setAttribute('width', cleanW);
        activeImage.setAttribute('height', cleanH);
    }
>>>>>>> billy-c-sprint-2-sms
});