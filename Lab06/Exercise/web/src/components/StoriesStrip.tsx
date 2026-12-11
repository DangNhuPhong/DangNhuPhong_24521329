import type { StoryProps } from '../types/post';

export function StoriesStrip({ stories }: { stories: StoryProps[] }) {
  return <section aria-labelledby="stories-title">
    <h2 id="stories-title">Stories</h2>
    <ul className="stories">
      {stories.map(({ id, player, title, sourceUrl }) => (
        <li key={id}>
          {sourceUrl ? <a href={sourceUrl}>{player} · {title}</a> : (
            <details><summary>{player}</summary><p>Mô phỏng · {title}</p></details>
          )}
        </li>
      ))}
    </ul>
  </section>;
}
