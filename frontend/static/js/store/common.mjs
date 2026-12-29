import { ApiUrls } from "../api/base-urls.mjs";


export function normalizeFile(data) {
    return {
        id: data.id,
        url: `${ApiUrls.media}/${data.id}`
    };
}


export function normalizeImages(data) {
    return data
        .filter(isImageFile)
        .map(file => ({...normalizeFile(file), name: file.name}));
}

export function isImageFile(file) {
    return /^\.?(png|jpe?g|webp|gif|avif)$/i.test(file.ext);
}

export function normalizeMedia(data) {
    return data.map(file => ({
        ...normalizeFile(file),
        name: file.name,
        ext: file.ext,
    }));
}


export function denormalize(data, bindings) {
    let result = {};
    for (const [from, to] of Object.entries(bindings)) {
        if (from in data)
            result[to] = data[from];
    }
    return result;
}
