export class FilePicker {
    constructor({element, registry}) {
        this.registry = registry;
        this.select = element.querySelector('select');
        this.link = element.querySelector('a');
        this.files = [];
        this.file = null;
        this.select.onchange = () => {
            this.setFile(this.files.find(file => file.id === this.select.value) ?? null);
        };
    }

    setFile(file) {
        this.file = file;
        this.render();
    }

    setFiles(files) {
        this.files = files;
        this.render();
    }

    render() {
        const files = [...this.files];
        if (this.file && !files.some(file => file.id === this.file.id))
            files.unshift(this.file);

        this.select.replaceChildren(this.option('', 'Не выбран'));
        for (const file of files)
            this.select.appendChild(this.option(file.id, file.name || `Текущий файл (${file.id})`));

        this.select.value = this.file?.id ?? '';
        this.link.classList.toggle('hidden', !this.file);
        if (this.file)
            this.link.href = this.file.url;
        else
            this.link.removeAttribute('href');
    }

    option(value, text) {
        const option = this.registry.getTemplate('file-option-template');
        option.value = value;
        option.textContent = text;
        return option;
    }

    data() {
        return this.file;
    }
}
