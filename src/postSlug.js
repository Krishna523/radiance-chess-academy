// Builds the URL slug for "Smart Kid of the Month" posts, including the student's country.

export const createSlug = (text) => {
    if (!text) return '';
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')        // Replace spaces with -
        .replace(/[^\w-]+/g, '')     // Remove all non-word chars
        .replace(/--+/g, '-');       // Replace multiple - with single -
};

// Used when a post does not say which country the student is from.
export const DEFAULT_COUNTRY = 'USA';

// Suggestions shown in the admin form. Any other country can still be typed in.
export const COUNTRIES = [
    'USA', 'Singapore', 'India', 'Canada', 'UK', 'UAE', 'Australia', 'New Zealand', 'Malaysia',
    'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain', 'Germany', 'France', 'Netherlands',
    'Ireland', 'Switzerland', 'Sweden', 'Norway', 'Denmark', 'Japan', 'Hong Kong', 'Sri Lanka', 'South Africa',
];

// Different spellings that should all give the same link.
const COUNTRY_ALIASES = [
    ['USA', /\b(usa|us|u\.s\.a?|united states|america)\b/i],
    ['UK', /\b(uk|u\.k|united kingdom|england|scotland|wales)\b/i],
    ['UAE', /\b(uae|u\.a\.e|united arab emirates|dubai|abu dhabi)\b/i],
];

const findCountry = (text) => {
    const alias = COUNTRY_ALIASES.find(([, regex]) => regex.test(text));
    if (alias) return alias[0];
    const known = COUNTRIES.find((name) => new RegExp(`\\b${name}\\b`, 'i').test(text));
    if (known) return known;
    // A country not in the list, e.g. ":- Nairobi, Kenya." -> "Kenya"
    return text.replace(/\(.*?\)/g, '').split(',').pop().replace(/[^\p{L}\s]/gu, '').trim();
};

// The post's own country, or for older posts the "Country:- ..." line in the student's bio.
export const postCountry = (post) => {
    const saved = post?.country?.trim();
    if (saved) {
        const alias = COUNTRY_ALIASES.find(([, regex]) => regex.test(saved));
        return alias ? alias[0] : saved;
    }
    const line = post?.studentBio?.match(/country\b(.*)/i);
    return (line && findCountry(line[1])) || DEFAULT_COUNTRY;
};

const slugEnding = (post) => `${createSlug(post.month)}-${createSlug(post.year)}-${createSlug(post.studentName)}`;

// e.g. smart-kid-of-the-month-from-singapore-november-2026-student-name
export const postSlug = (post) => {
    if (!post.month || !post.year) return createSlug(post.studentName);
    const country = createSlug(postCountry(post)) || createSlug(DEFAULT_COUNTRY);
    return `smart-kid-of-the-month-from-${country}-${slugEnding(post)}`;
};

// Finds the post for a URL. Links shared earlier with a different country
// (every link used to say "from-usa") still open the right post.
export const findPostBySlug = (posts, slug) =>
    posts.find((p) => postSlug(p) === slug) ||
    posts.find((p) => p.month && p.year && slug.startsWith('smart-kid-of-the-month-') && slug.endsWith(`-${slugEnding(p)}`));
