/** How much lower the line of a text is that iOS may shrink, in points (invisible, and enough at every iOS text size). */
export const FIT_ROOM = 0.02;

/**
 * The line height for a text with `adjustsFontSizeToFit`. iOS shrinks such a text until it fits its box, in height too.
 * With a fixed line height a text is as high as its box at every font size, and at some places on a page the box comes
 * out a hair lower (positions are rounded to pixels). Then no size fits and iOS goes down to 4 points: a button whose
 * label nobody can read. With this little room it always fits, so only a text that's too wide gets smaller.
 */
export const fitLineHeight = (lineHeight: number) => lineHeight - FIT_ROOM;
