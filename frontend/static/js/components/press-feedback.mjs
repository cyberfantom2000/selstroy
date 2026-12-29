export function bindPressFeedback(element) {
    element.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch' && event.isPrimary)
            element.setAttribute('data-pressed', '');
    });

    const release = event => {
        if (event.pointerType === 'touch' && event.isPrimary)
            element.removeAttribute('data-pressed');
    };
    element.addEventListener('pointerup', release);
    element.addEventListener('pointercancel', release);
}
