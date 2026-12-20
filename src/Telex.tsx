// Manual conversion only. Android owns the composing text until the user taps.
export function decodeTelex(text: string) {
  return text.replace(/[a-z]+/gi, (word) => {
    word = word.replace(/([aeiouyw])([sfrxj])(ng|nh|ch|[ncmtp])$/i, "$1$3$2");
    const parts = word.replace(/dd|aa|aw|ee|oo|uow|ow|uw/gi, (p) => {
      const ch = (
        {
          dd: "đ",
          aa: "â",
          aw: "ă",
          ee: "ê",
          oo: "ô",
          uow: "ươ",
          ow: "ơ",
          uw: "ư",
        } as Record<string, string>
      )[p.toLowerCase()];
      return p[0] === p[0].toUpperCase() ? ch.toUpperCase() : ch;
    });
    const tone = "sfrxj".indexOf(parts.slice(-1).toLowerCase());
    if (tone < 0) return parts;
    const root = parts.slice(0, -1),
      lower = root.toLowerCase();
    let vowels = Array.from(lower.matchAll(/[aeiouyăâêôơư]/g), (m) => m.index!);
    if (!vowels.length) return parts;
    if (vowels.length > 1 && /^(qu|gi)/.test(lower)) vowels.shift();
    const index =
      vowels.find((i) => "êơ".includes(lower[i])) ??
      vowels.find((i) => "ăâôư".includes(lower[i])) ??
      vowels[
        vowels.length === 3
          ? 1
          : vowels.at(-1) === root.length - 1
            ? 0
            : vowels.length - 1
      ];
    return (
      root.slice(0, index + 1) +
      ["\u0301", "\u0300", "\u0309", "\u0303", "\u0323"][tone] +
      root.slice(index + 1)
    ).normalize("NFC");
  });
}
export function Telex({ field }: { field: string }) {
  return (
    <button
      className="telex"
      type="button"
      title="Gõ Nguyeexn rồi bấm để đổi thành Nguyễn"
      onClick={(e) => {
        e.preventDefault();
        const el = e.currentTarget
          .closest("label")
          ?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
            "input,textarea",
          );
        if (!el) return;
        el.setRangeText(decodeTelex(el.value), 0, el.value.length, "end");
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.focus();
      }}
      aria-label={"Đổi Telex cho " + field}
    >
      Đổi Telex
    </button>
  );
}
