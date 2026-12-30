# What Cookie Consent does for the law

Cookie Consent follows the rules of the EU, with Finland as the reference. We read the law and the guides of the authorities before we built it. This is not legal advice. Every app has to check its own case, and other countries can have other rules.

Checked on 30 December 2026.

## Rules and what follows from them

Law and court rulings are marked with L, and guides of authorities with G. The rest is our own choice.

| Rule                                                                                                                                                  | What the component does                                                                                                                    | What the app does                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Storing or reading anything on a device needs consent, unless it is necessary for what the person asked for (L [1], [2], [3]). It is not only cookies | For a group that people can refuse, `has()` is false until they choose, also on the server. Covers cookies and four other kinds of storage | Loads scripts and stores data only when `has()` is true                         |
| "Necessary" is a narrow term, and the site has to prove it (L [4])                                                                                    | People cannot turn off a group with `required`                                                                                             | Decides what is necessary, and can explain why                                  |
| A choice made in advance is not consent (L [3])                                                                                                       | Every optional group is off at first                                                                                                       |                                                                                 |
| Refusing is as easy as accepting. Consent was not valid when accepting was quick and stood out, and refusing took more steps (L [5], G [6], [7])      | Both buttons are in the first view, next to each other, and look the same                                                                  | Does not give one of them another style                                         |
| Scrolling, or using the site, is not consent (G [8])                                                                                                  | Only the buttons save a choice. The banner has no close button                                                                             | Works with only the necessary storage                                           |
| Separate purposes need separate consent (G [8])                                                                                                       | One checkbox for each group                                                                                                                | Makes one group for each purpose                                                |
| People know the purpose, the duration and who gets the data (L [3], G [6])                                                                            | Shows the name, kind, purpose, provider and duration of every item, and names the other providers in the first view                        | Writes true descriptions, in the language of the page                           |
| Taking back consent is as easy as giving it, and has an effect (L [9], G [6])                                                                         | `openBanner()` and the settings page. Deletes what belongs to the refused groups, and keeps deleting it                                    | Has a link on every page. Stops scripts, and handles what a script cannot reach |
| A change of purposes or cookies needs a new question (G [6], [8])                                                                                     | Asks again when an item, a group or its `version` changes                                                                                  | Changes `version` when the meaning of a group changes                           |
| The site can prove consent (L [9], G [6])                                                                                                             | `record()` has a random id, the time, the groups with their fingerprints, and whether the banner or the settings page asked                | Sends it to a server if needed, and keeps the old texts                         |
| Asking does not block the page (G [6])                                                                                                                | The banner is not modal                                                                                                                    | Does not hide content until people accept                                       |

No law gives a number of months after which a site has to ask again. The default is 180 days. A proposal of the EU, which is not law yet, would stop a site from asking again too soon after a refusal: at least 4 months in the text of the Council, and 6 months in that of the Commission [10]. The default fits both.

## Limits

- A script cannot see or delete `HttpOnly` cookies, or anything that another site stored in its own context.
- Safari deletes cookies that a script wrote after 7 days without a visit, and sometimes sooner. People then see the banner again.
- The consent cookie itself counts as necessary. No source that we read says so in these words, so it holds nothing except the choice and its proof.

## Not checked

We did not check the rules of other countries of the EU, and found no detailed guide of the Finnish Data Protection Ombudsman. The Digital Omnibus of the EU can change these rules, so check them again when it becomes law.

## Sources

1. [ePrivacy Directive, article 5(3)](http://publications.europa.eu/resource/celex/02002L0058-20091219)
2. [Finnish Act 917/2014, section 205](https://www.finlex.fi/fi/lainsaadanto/2014/917)
3. [Court of Justice of the EU, Planet49, C-673/17](http://publications.europa.eu/resource/celex/62017CJ0673)
4. [Finnish Supreme Administrative Court, KHO:2026:64](https://www.finlex.fi/fi/oikeuskaytanto/korkein-hallinto-oikeus/ennakkopaatokset/2026/64)
5. [Finnish Supreme Administrative Court, KHO:2026:65](https://www.finlex.fi/fi/oikeuskaytanto/korkein-hallinto-oikeus/ennakkopaatokset/2026/65)
6. [Traficom, guide for service providers](<https://www.traficom.fi/files/media/regulation/Guidance_on_the_use_of_web_cookies_for_the_service_providers%20(002).pdf>)
7. [European Data Protection Board, Cookie Banner Taskforce](https://www.edpb.europa.eu/system/files/documents/2023-01/edpb_20230118_report_cookie_banner_taskforce_en.pdf)
8. [European Data Protection Board, guidelines 05/2020 on consent](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf)
9. [General Data Protection Regulation, article 7](http://publications.europa.eu/resource/celex/32016R0679)
10. [Digital Omnibus, mandate of the Council](https://data.consilium.europa.eu/doc/document/ST-14756-2026-INIT/en/pdf)
