export default function isEmptyTransitionName(name) {
    const normalizedName = (name ?? '').trim();

    return normalizedName === '' || /^(?:skip\s*\d*|tau)$/i.test(normalizedName);
}
