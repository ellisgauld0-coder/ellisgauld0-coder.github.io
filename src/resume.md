---
layout: layouts/page.njk
title: Resume
description: Education, experience and skills.
---

## Education

<ul class="timeline">
  <li>
    <h3>BA (Hons) Accounting and Finance</h3>
    <span class="when">Robert Gordon University · Expected 2028</span>
  </li>
</ul>

## Experience

{%- set sims = certifications.simulations | selectattr("done") %}
{% if sims | length %}
<h3 class="cert-group">Virtual work experience</h3>
<ul class="timeline">
  {%- for s in sims %}
  <li>
    <h3>{{ s.company }}: {{ s.name }}</h3>
    <span class="when">Forage{% if s.date %} · {{ s.date | readableDate }}{% endif %}{% if s.url %} · <a href="{{ s.url }}">View certificate</a>{% endif %}</span>
    {%- if s.note %}<p>{{ s.note }}</p>{% endif %}
  </li>
  {%- endfor %}
</ul>
{% else %}
<p class="soon">Coming soon.</p>
{% endif %}

{%- set anyDone = false %}
{%- for g in certifications.groups %}{% if g.items | selectattr("done") | length %}{% set anyDone = true %}{% endif %}{% endfor %}

{% if anyDone %}
## Certifications

{% for g in certifications.groups %}
{%- set done = g.items | selectattr("done") %}
{%- if done | length %}
<h3 class="cert-group">{{ g.title }}</h3>
<ul class="cert-list">
  {%- for c in done %}
  <li>
    <span class="cert-name">{% if c.url %}<a href="{{ c.url }}">{{ c.name }}</a>{% else %}{{ c.name }}{% endif %}</span>
    <span class="when">{{ c.issuer }}{% if c.date %} · {{ c.date | readableDate }}{% endif %}</span>
  </li>
  {%- endfor %}
</ul>
{%- endif %}
{% endfor %}
{% endif %}
