export const CONSTRUCTIVE_MIN_LENGTH = 40;
export const CONSTRUCTIVE_REVIEW_POINTS = 15;
export const STANDARD_REVIEW_POINTS = 2;
export const REVIEW_BOOST_COST = 25;

export function isConstructive(text) {
  return text.trim().length >= CONSTRUCTIVE_MIN_LENGTH;
}

export function pointsForComment(text) {
  return isConstructive(text) ? CONSTRUCTIVE_REVIEW_POINTS : STANDARD_REVIEW_POINTS;
}
