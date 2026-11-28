import { parseFragment, serialize, type DefaultTreeAdapterTypes } from 'parse5';

function absolutizeRootRelativeUrl(value: string, base: string): string {
  const url = value.trim();
  return url.startsWith('/') && !url.startsWith('//') ? new URL(url, base).href : value;
}

function absolutizeSrcset(srcset: string, base: string): string {
  // A candidate URL can contain commas; a trailing comma or a descriptor separator ends it.
  const candidates = /([^,\t\n\f\r ][^\t\n\f\r ]*)(?:(?<=,)|(?:[^,(]|\([^)]*\))*,?)/g;
  return srcset.replace(
    candidates,
    (candidate, url: string) => absolutizeRootRelativeUrl(url, base) + candidate.slice(url.length)
  );
}

export function absolutizeFeedHtml(html: string, base: string): string {
  const fragment = parseFragment(html);

  function rewriteAttributes(node: DefaultTreeAdapterTypes.ParentNode): void {
    for (const child of node.childNodes) {
      if (!('attrs' in child)) continue;

      for (const attr of child.attrs) {
        if (attr.name === 'href' || attr.name === 'src') {
          attr.value = absolutizeRootRelativeUrl(attr.value, base);
        } else if (attr.name === 'srcset') {
          attr.value = absolutizeSrcset(attr.value, base);
        }
      }

      rewriteAttributes('content' in child ? child.content : child);
    }
  }

  rewriteAttributes(fragment);
  return serialize(fragment);
}
