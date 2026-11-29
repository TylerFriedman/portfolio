// a link with download saves what it points to as a file instead of opening it
export function download(href: string, name: string) {
  Object.assign(document.createElement('a'), { href, download: name }).click();
}
