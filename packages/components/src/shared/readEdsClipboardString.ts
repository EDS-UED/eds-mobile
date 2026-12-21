/** Expo `expo-clipboard` · 未安装或读失败时返回 `null`。 */
export async function readEdsClipboardString(): Promise<string | null> {
  try {
    const clipboard = await import('expo-clipboard');
    const raw = await clipboard.getStringAsync();
    const text = raw.trim();
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
}