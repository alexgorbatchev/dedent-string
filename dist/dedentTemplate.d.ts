/**
 * Processes a template string by removing common indentation and replacing placeholders with values.
 *
 * This function:
 * - Removes common leading whitespace using dedentString
 * - Replaces standalone placeholders (for example, {key}) with properly indented multiline values
 * - Replaces inline placeholders within text with their corresponding values
 *
 * @param template - The template string containing placeholders in the format {key}
 * @param values - An object mapping placeholder keys to their replacement values
 * @returns The processed string with proper indentation and replaced placeholders
 */
export declare function dedentTemplate(template: string, values: Record<string, string>): string;
