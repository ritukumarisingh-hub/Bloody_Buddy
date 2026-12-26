const Community=()=>{
    return(
        <section className="community" id="community">
        <div className="community-inner">
          <div className="community-copy">
            <div className="section-kicker">
               COMMUNITY GROWTH &amp; IMPACT
            </div>
            <h2>
              More donors,
              <br />
              <em>more people helped.</em>
            </h2>
            <p>
              As more people sign up to donate, it gets easier
              <br /> for someone nearby to find a match.
            </p>
          </div>
          <div className="chart-card">
            <div className="chart-heading">
              <div>
                <strong>Donor community growth</strong>
                <small>Registered donors</small>
              </div>
              <span>SAMPLE DATA</span>
            </div>
            <div className="chart">
              <div className="y-labels">
                <span>3k</span>
                <span>2k</span>
                <span>1k</span>
                <span>0</span>
              </div>
              <svg
                viewBox="0 0 600 150"
                preserveAspectRatio="none"
                aria-label="Donor community growth chart"
              >
                <defs>
                  <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#c94769" stopOpacity=".4" />
                    <stop offset="1" stopColor="#c94769" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  className="area"
                  d="M8 127 C90 116 116 108 174 101 S278 87 330 67 S440 47 492 36 S560 20 594 8 L594 145 L8 145Z"
                />
                <path
                  className="line"
                  pathLength="1"
                  d="M8 127 C90 116 116 108 174 101 S278 87 330 67 S440 47 492 36 S560 20 594 8"
                />
                <g className="points">
                  <circle cx="8" cy="127" r="4" />
                  <circle cx="174" cy="101" r="4" />
                  <circle cx="330" cy="67" r="4" />
                  <circle cx="492" cy="36" r="4" />
                  <circle cx="594" cy="8" r="4" />
                </g>
              </svg>
            </div>
            <div className="months">
              <span>JAN</span>
              <span>MAR</span>
              <span>MAY</span>
              <span>JUL</span>
              <span>SEP</span>
            </div>
          </div>
          <div className="stats">
            <article>
              <b>8,400</b>
              <strong>Registered donors</strong>
              <small>People who signed up to give blood</small>
            </article>
            <article>
              <b>2,100</b>
              <strong>People helped by Bloody Buddy</strong>
              <small>Recipients supported by the donor network</small>
            </article>
            <article>
              <b>+32%</b>
              <strong>Growth this quarter</strong>
              <small>Increase in donor registrations</small>
            </article>
          </div>
          <p className="fine-print">All community figures are illustrative.</p>
        </div>
      </section>
    )
}
export default Community;