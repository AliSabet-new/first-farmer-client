const URL_PATTERN = "(?:https?:\\/\\/|www\\.)[^\\s<>\"'\\\\]+";
const TRAILING_PUNCT = /[.,;:!?\u060C\u061B)\]}>"'»]+$/g;
const trimUrl = (raw) => raw.replace(TRAILING_PUNCT, "");

const samples = [
  "https://google.com",
  "see https://t.me/foo please",
  "https://example.com/foo_bar_baz",
  "www.test.com/x",
  "متن https://firstfarmer.ir/path?x=1 .",
  "https://instagram.com/p/abc/",
];

for (const s of samples) {
  const re = new RegExp(URL_PATTERN, "gi");
  let m;
  const found = [];
  while ((m = re.exec(s))) found.push(trimUrl(m[0]));
  console.log(JSON.stringify(s), "=>", found);
}
