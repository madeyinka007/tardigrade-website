# Testimonial request email (spec 007)

A template the company sends to past clients to collect real testimonials for the home page. Fill in
the bracketed parts. Keep the signed reply (or written approval email) as the approval record: who
approved and when go into `approvedBy` and `approvedAt` in the testimonial's content entry.

Send it to a named contact who worked with the company on the project, not a general inbox. Only
clients whose name the company may also show (see `content/clients.yaml`) can be named with their
organisation; others can be quoted with name and role only.

---

**Subject:** A short quote about your [project name] project with Tardigrade

Dear [Contact name],

Thank you again for choosing Tardigrade Integrated Technology Limited for [short project
description, for example "the chilled water system installation at your Victoria Island
facility"] in [year].

We are updating our website and would value a few words about your experience of working with us.
Prospective clients find it helpful to hear directly from organisations we have supported.

If you are willing, please reply with:

1. **Your comments**: two or three sentences (up to about 45 words) about working with us. For
   example, how the work was planned and delivered, how our team communicated, or how the
   installation has performed since.
2. **Your name and job title** as you would like them shown.
3. **Your organisation's name**: yes or no to showing it next to your comments.
4. **A photograph** (optional): a head-and-shoulders photo if you are happy for it to appear. If
   not, we will show your initials instead.
5. **Your rating** of our service, from 1 to 5 stars.
6. **Your permission**: a line confirming that we may publish your comments, name, job title and
   (if given) photograph on our website, for example: "I agree to Tardigrade Integrated Technology
   Limited publishing the above on its website."

We will not change the meaning of your words. We may shorten them to fit, and we will send you the
final text to approve before it is published. You can ask us to remove your testimonial at any
time.

Thank you for your time and for your continued trust.

Kind regards,

[Name]
[Role]
Tardigrade Integrated Technology Limited
[Phone] · [Email]

---

## After a reply arrives

- Publish only with the written permission (item 6) and only if the rating is five stars (spec 007
  FR-005).
- If the text was shortened, send the final wording back and wait for the client's "yes" before
  publishing.
- Store the photograph only if the client agreed to it, and mark the photo as approved.
- Replace one sample testimonial in `content/` with the real one, and record `approvedBy` (the
  contact's name and role) and `approvedAt` (the date of their written approval).
