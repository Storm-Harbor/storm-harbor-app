// Keep the English phrases in reading order within localised sentences, including RTL.
const phrases = /(Disaster Recovery|Open Source|Control Plane|Harbor Lens|Storm Harbor|GitHub App|[Rr]unbooks?|[Bb]ackups?)/;

export function TechnicalText({children}: {children: string}) {
  return children.split(phrases).map((text, index) => index % 2
    ? <bdi key={index} lang="en" dir="ltr" translate="no">{text}</bdi>
    : text);
}
