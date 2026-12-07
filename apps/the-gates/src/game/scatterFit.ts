/** Moving Keys use the masked reel field. Promote only after contact, never on reel exit. */
export function scatterOverFrame(
	phase: string,
	travelling: boolean,
	reduced: boolean,
	elapsed: number,
	contact: { delay: number; duration: number },
) {
	if (!travelling) return true;
	if (phase === 'spinning') return false;
	return reduced || elapsed >= contact.delay + contact.duration;
}
