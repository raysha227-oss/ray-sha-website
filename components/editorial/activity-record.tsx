import { personalGalleries } from "@/content/personal-galleries";
import { activityGroups } from "@/content/activity-events";

import { PhotoSlider } from "./photo-slider";

export function ActivityRecord() {
  return (
    <section
      id="asb-events"
      className="activity-record"
      aria-labelledby="activity-title"
    >
      <div className="activity-overview">
        <div className="activity-intro">
          <h2 id="activity-title">School life, together.</h2>
          <p>
            For the Welcome Party, we made room for different kinds of
            socialising: somewhere quiet to talk, a group game, and food and
            drinks.
          </p>
          <p>
            Other days meant rehearsing, checking scripts, gathering music
            recommendations for a campus scavenger hunt, or staying after an
            event to clean up.
          </p>
          <p>
            I’ve been part of the ASB since Grade 9—Secretariat in 9th,
            behind-the-scenes Vice President in 10th, President in 11th, and
            documentation and handoff in 12th.
          </p>
        </div>
        <PhotoSlider
          label="ASB and friends"
          photos={personalGalleries.people}
        />
      </div>
      <div className="event-groups">
        <h3>A few events</h3>
        {activityGroups.map((group) => (
          <details key={group.title}>
            <summary>{group.title}</summary>
            <dl>
              {group.events.map(([name, description]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>
    </section>
  );
}
