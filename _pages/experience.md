---
layout: archive
title: "Experience"
permalink: /experience/
description: "Professional machine learning engineering, computer vision research, and earlier academic roles of M. Usman Rafique."
---

<p class="page-intro">Technical experience across autonomous driving, warehouse robotics, applied computer vision R&amp;D, and academic research. See also <a href="{{ '/cv/' | relative_url }}">CV</a> and <a href="{{ '/teaching/' | relative_url }}">Teaching</a>.</p>

<section aria-labelledby="exp-industry">
  <h2 id="exp-industry">Industry</h2>
  {% include experience-list.html mode="full" section="industry" %}
</section>

<section aria-labelledby="exp-earlier">
  <h2 id="exp-earlier">Earlier Research &amp; Engineering Roles</h2>
  {% include experience-list.html mode="compact" section="earlier" %}
</section>

<section aria-labelledby="exp-education">
  <h2 id="exp-education">Education</h2>
  <ul class="dated-list">
    {% for edu in site.data.experience.education %}
      <li class="dated-row">
        <span class="dated-row__date">{{ edu.period }}</span>
        <div class="dated-row__content">
          <span class="dated-row__heading">{{ edu.degree }}</span>
          <span class="dated-row__meta"> &mdash; {{ edu.institution }}</span>
          {% if edu.details and edu.details != "" %}
            <p class="dated-row__summary">{{ edu.details }}</p>
          {% endif %}
        </div>
      </li>
    {% endfor %}
  </ul>
</section>
