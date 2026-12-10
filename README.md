# vue3-pinboard

Vue3 Pinboard is a framework for creating apps for investigating a single data layer in great detail. It has a refine panel along the top, which you can use to filter some of the pins and data off of the app. It also shows a map panel on the right, and a list of pins on the left, which can opened and closed to show more data about the pin.

The package is in npm as [@phila/pinboard](https://www.npmjs.com/package/@phila/pinboard).

It is used to create multiple apps for the City of Philadelphia, including:

|Site|URL|GitHub|
|---|---|---|
|After school and summer program locator|https://www.phila.gov/ost/program-locator/#/|[repo](https://github.com/CityOfPhiladelphia/ost-finder)|
|Black male resource finder|https://www.phila.gov/obme/resources/|[repo](https://github.com/CityOfPhiladelphia/obme-finder)|
|Business resource finder|https://www.phila.gov/commerce/business-resource-finder/|[repo](https://github.com/CityOfPhiladelphia/business-technical-support-finder)|
|Capital projects finder|https://www.phila.gov/capital-projects-finder/|[repo](https://github.com/CityOfPhiladelphia/capital-projects-resource-finder)|
|COVID-19 testing finder|https://www.phila.gov/covid-testing-sites/|[repo](https://github.com/CityOfPhiladelphia/covid-testing-sites-finder)|
|Farmers' Markets Finder|https://www.phila.gov/farmers-markets/|[repo](https://github.com/CityOfPhiladelphia/farmers-markets-finder)|
|Food and meal finder|https://www.phila.gov/food/|[repo](https://github.com/CityOfPhiladelphia/free-meals-resource-finder)|
|Immigrant resource finder|https://www.phila.gov/oia/resource-finder/|[repo](https://github.com/CityOfPhiladelphia/immigrant-resource-finder)|
|Lactation space finder - City employee|https://city-lactation-spaces.phila.gov/|[repo](https://github.com/CityOfPhiladelphia/lactation-spaces-finder)|
|Lactation space finder - Public|https://lactation-spaces.phila.gov/|[repo](https://github.com/CityOfPhiladelphia/lactation-spaces-finder)|
|Mail-in voting finder|https://vote.phila.gov/ballot-drop-off/|[repo](https://github.com/CityOfPhiladelphia/mail-in-vote-finder)|
|Philly free wi-fi finder|https://www.phila.gov/wifi/|[repo](https://github.com/CityOfPhiladelphia/wifi-finder)|
|Primary care finder|https://www.phila.gov/primary-care/|[repo](https://github.com/CityOfPhiladelphia/primary-care-finder)|
|Recycling and donation finder|https://www.phila.gov/recycling-donation-finder/|[repo](https://github.com/CityOfPhiladelphia/recycling-and-donation-finder)|

![Phone_List_Example](https://mapboard-images.s3.amazonaws.com/vue3-pinboard/vue3pinboard_phone_list.png)
![Phone_Map_Example](https://mapboard-images.s3.amazonaws.com/vue3-pinboard/vue3pinboard_phone_map.png)
![Desktop_Example](https://mapboard-images.s3.amazonaws.com/vue3-pinboard/vue3pinboard_desktop.png)

## Setup
`npm install`

### Local development
To set up an app that uses @phila/pinboard, create a vue3 project, and do `npm install @phila/pinboard`.

From an app that uses @phila/pinboard, do `npm link @phila/pinboard` and then `npm run dev`, and changes you make to vue3-pinboard will be visible in the dev app running.

## Deploying
Create pull request for changes and merge into `main` branch.  run `npm version patch`, `npm version minor` or `npm version major` to bump the version number up and then `git push --tags` for github actions build to kick-off.

## Release Notes

### 2.10.2

* zip code shapes load from databridge (`zipcodes_poly`) through the gateway instead of ArcGIS Online, using the app's `gatewayClientId`

### 2.10.1

* address suggestions use smaller text, styled like vue3-atlas

### 2.10.0

* adds optional address suggestions under the address search bar - turn them on with `searchBar.addressSuggestions: true` in the app config
* suggestions start once the search text looks like an address (a house number, a space, and the start of a street name, e.g. "1234 m"), so keyword and zip code searches don't trigger them
* suggestions use the app's `gatewayClientId`
* fixes the "Please search an address" warning in the address search bar, which threw an error instead of showing
* adds vitest - `npm test` runs the unit tests

### 2.9.0

* address search uses AIS at `https://api-prod.phila.gov/ais/v1`
* **before upgrading, apps must set `gatewayClientId` in their config**
* with `agoTokenNeeded: true`, the ArcGIS token is now added only to data sources with `dependent: 'agoToken'`

### 2.8.2

* upgrades Cyclomedia's StreetSmart API from v25.8 to v26.4, and reads the camera position from its new location (`viewer.props.recording.xyz`)

### 2.8.1

* exports `useI18n`, so apps can use pinboard's vue-i18n instead of installing their own

### 2.8.0

* upgrades maplibre-gl to 6.18
* address marker image is now bundled into pinboard, so apps no longer need their own `public/images/marker_blue_base_5.png`

### 2.7.13

* updates dependencies, including vue-i18n security fix

### 2.7.12

* fixes google analytics tags

### 2.7.11

* uses OIDC to push to npmjs

### 2.7.10

* adds translation to legends

### 2.7.9

* adds message to user while geolocation is taking place

### 2.7.8

* fixes cyclomedia from resetting the angle every time the view is moved

### 2.7.7

* fixes geolocation

### 2.7.6

* more fixes for header padding

### 2.7.5

* fixes padding of branding logo

### 2.7.4

* fixes underlining of icons in mobile and disabled scrollbars in desktop, adds padding to branding logo

### 2.7.3

* fixes sorting by distance and disabled vertical scrollbar

### 2.7.2

* uses 2025 imagery

### 2.7.1

* fixes button and link styles

### 2.7.0

* Pinboard now loads common external scripts itself instead of parent apps to do the imports

### 2.6.21

* fix issue where toggle switch failed to render

### 2.6.20

* added small margin to top of toggles

### 2.6.19

* fixes rendering issue with toggle slider when zooming

### 2.6.18

* adds @fortawesome/free-brands-svg-icons

### 2.6.17

* uses pinia 3.0.4

### 2.6.16

* upgrades vue, vue-router, and vue-i18n

### 2.6.15

* upgrades dev dependencies since they cause conflicts with individual projects that import vue3-pinboard

### 2.6.14

* fixes bug where same keyword could be added to query params repeatedly

### 2.6.13

* fixed bug where closing keyword box closed all boxes

### 2.6.12

* restores searchbox fixes

### 2.6.11

* default value for toggleKey in TooltipCHeckbox

### 2.6.10

* fixes error where keyword serch boxes could not be closed
  
### 2.6.9

* fix for categoryField refine apps

### 2.6.8

* adds (back?) the ability to add a tooltip to a label of a radio button set in the refine panel

### 2.6.7

* adds missing params to printView, fixes bug with site count

### 2.6.6

* makes print/share section opt out instead of opt in
* fixes bug with camera placement in cyclomedia
* fixes bug with opening cyclomedia after using print view

### 2.6.5

* reduced busy work

### 2.6.4

* fixes a problem where tags would no render under certain circumstances

### 2.6.3

* allows alternate text for certain elements

### 2.6.2

* fixes attempt to translate content that did not need translation

### 2.6.1

* fixes results count for using toggleable data

### 2.6.0

* breaking change - projects now need to reference pinboard's index.css instead of style.css

### 2.5.2

* allows adding a toggle to a group of checkboxes in multiple field groups apps

### 2.5.1

* fixes bug where title loads in a language and can't be changed

### 2.5.0

* fix for the zipcodes service changing from uppercase to lowercase

### 2.4.2

* sets document.title on app load, so that it has the same title as the app header

### 2.4.1

* fixed translation for selected boxes

### 2.4.0

* changed the way the translation files store languages

### 2.3.7

* refactor of the RefinePanel vue component

### 2.3.6

* passes useRoute and useRouter into pinboard object

### 2.3.5

* allows hiding the print-share-section in cards

### 2.3.4

* allows for reconfiguring of the data object for capital projects

### 2.3.3

* fix for all categoryField_array apps

### 2.3.2

* allows functions in footerLinks

### 2.3.1

* makes app title in browser tab change with changes in language

### 2.3.0

* changes for filtering in other languages

### 2.2.19

* fixes bug with opening cyclomedia

### 2.2.18

* fixes bug with geolocation

### 2.2.17

* uses 2024 imagery

### 2.2.16

* adds alert banner back into project

### 2.2.15

* successfully adds deep-merged i18n messages so that ExpandCollapseContent.vue of a project can use them

### 2.2.14

* fixes Cyclomedia locale bug

### 2.2.13

* adds translations for address search bar combos

### 2.2.12

* adds 6 more languages to the language base

### 2.2.11

* merges changes from fix/translate-keywords
* fixes underlining of languages in dropdown

### 2.2.10

* hides i18n selector in print view if it is set to hidden

### 2.2.9

* adds half-second timeout to auto print command in print view

### 2.2.8

* fixes capitalization of Select all

### 2.2.7 - 3/26/2025

* fixes capitalization of ZIP code in i18n file

### 2.2.6 - 3/26/2025

* adds underlines to links except the title and footer

### 2.2.5 - 3/26/2025

* adds ability to use customRouterView in banner

### 2.2.4 - 3/21/2025

* fixes bug with subtitle in print view

### 2.2.3 - 3/21/2025

* fixes distance dropdown when lang switches, adds translations of many languages

### 2.2.2 - 3/20/2025

* fixes for allowing search of multiple array fields
* adds translations of 1 possible searchbar placeholder value to i18n

### 2.2.1 - 3/18/2025

* bug-fix: removes checkboxes in mobile

### 2.2.0 - 3/18/2025

* breaking change - allows no app subtitle when using i18n for whole app
* allows links in alert banner

### 2.1.18 - 3/11/2025

* makes airtable endpoint work

### 2.1.17 - 2/3/2025

* makes fuse distance 200

### 2.1.16 - 2/3/2025

* uses fuse.js 7.1.0

### 2.1.15 - 1/24/2025

* fixes bug with buffer search now that all points (even without geometry) are accepted

### 2.1.14 - 1/22/2025

* opens cyclomedia on city hall if the current data point doesn't have map coordinates

### 2.1.13 - 1/21/202

* fixes for data for ost finder

### 2.1.12 - 1/21/2025

* allows data from carto to be displayed, even if there is no geometry

### 2.1.11 - 1/21/2025

* fixes small refine bug with case where a point has no services offered

### 2.1.10 - 1/21/2025

* allows geojson data from arcgis to be displayed, even if there is no geometry

### 2.1.9 - 1/21/2025

* fixes bug with refine panel radio buttons in categoryField_value apps

### 2.1.8 - 1/17/2025

* fixes placement of ExpandCollapse + icon in mobile
* adds clearAllClicked flag to MainStore, so that RefinePanel.vue watch selectedArray does not change route if it is true

### 2.1.7 - 1/16/2025

* fixes automatic holiday banner

### 2.1.6 - 1/16/2025

* fixes removing zipcode from map if you hit back button

### 2.1.5 - 1/16/2025

* fixes README for new vue3-pinboard repo

### 2.1.4 - 1/16/2025

* sets up MainStore.filterChangeCounter to remove map popups if the popup is related to a point that is filtered off the map

### 2.1.3 - 1/16/2025

* fixes back button for removing a keyword

### 2.1.2 - 1/15/2025

* fixes bug in push process

### 2.1.1 - 1/15/2025

* does release in production mode, so that the console logs are hidden

### 2.1.0 - 1/15/2025

* uses vue3

### all 2.0.x versions

These are not listed, as this was the development in upgrading pinboard from vue2 to vue3
All versions previous to this were in the original repo [pinboard](https://github.com/CityOfPhiladelphia/pinboard)

### 1.3.3 - 9/24/2024

* comments out sorting of currentData in Map.vue, since it can be done in the data query

### 1.3.2 - 9/24/2024

* fix for backwards compatibility for recycling finder
* allows sorting the data for the map, so you can put some points above others (when they are doubled)

### 1.3.1 - 8/27/2024

* adds a fix for a tooltip for a multiple refine group

### 1.3.0 - 8/27/2024

* adds a fix to Fuse for handling keyword matches

### 1.2.15 - 8/23/2024

* merges all work for setting up lactation-spaces-finder

### 1.2.14 - 6/7/2024

* allows sizing the logo

### 1.2.13 - 4/17/2024

* fixes bug in MapPanel.vue that was causing a console error when loading with a pin in the url

### 1.2.12 - 2/28/2024

* uses @phila/vue-datafetch that adds headers to http request

### 1.2.11 - 12/21/2023

* allows forced message in holiday banner

### 1.2.10 - 11/27/2023

* makes "forceBanner" option work for a week after a holiday

### 1.2.9 - 11/21/2023

* sets up "forceBanner" option for holidays, which overrules the automatic holiday banner option

### 1.2.8 - 11/13/2023

* incorporates @phila/vue-datafetch 2.2.16, which has a small bugfix for pinboard after major changes for mapboard

### 1.2.7 - 10/17/2023

* small bugfixes for running business resource finder off 1.2.x release

### 1.2.6 - 10/5/2023

* sets up holiday banner for translating holiday names

### 1.2.5 - 9/5/2023

* uses new gtag id for GA4 for 2nd time

### 1.2.4 - 8/31/2023

* small fix for holiday banner

### 1.2.3 - 8/30/2023

* reverts gtag change
* sets up automatic holiday banner

### 1.2.2 - 8/14/2023

* changes gtag to use phila.gov GA4 id

### 1.2.1 - 7/24/2023

* bugfix for singular section titles in expand-collapses

### 1.2.0 - 7/14/2023

* releases many features created during user testing

### 1.1.47 - 6/8/2023

* adds css for alert modal

### 1.1.46 - 3/24/2023

* fixes bug with using maplibre

### 1.1.45 - 3/24/2023

* uses @phila/vue-mapping with updated maplibre and @phila/vue-datafetch with updated geoserver

### 1.1.44 - 2/22/2023

* fixes bug with apps that do not use circlemarkers

### 1.1.43 - 2/21/2023

* fixes bug with using tab and spacebar to open refine panel

### 1.1.42 - 2/9/2023

* updates packages

### 1.1.41 - 12/27/2022

* undoes change to filtering of categoryField_array apps

### 1.1.40 - 12/23/2022

* fixes bug with filtering of categoryField_array apps

### 1.1.39 - 10/25/2022

* fixes gtag for language selector

### 1.1.38 - 9/27/2022

* changes terminology from from dependent/independent to checkbox/radio
* fixes for screen readers

### 1.1.37 - 9/9/2022

* ran package updates

### 1.1.36 - 9/7/2022

* allows website text to wrap in default cards

### 1.1.35 - 9/7/2022

* cleans up css of default cards

### 1.1.34 - 9/6/2022

* moves more css into main project
* does not conditionally import any @phila/vue-mapping elements

### 1.1.33 - 9/1/2022

* moves css from primary care finder into src/assets/scss/expandCollapse.scss

### 1.1.32 - 8/18/2022

* fixes refine to filter in default i18n files

### 1.1.31 - 8/17/2022

* further bug fix for translating tags in refine panel

### 1.1.30 - 8/17/2022

* makes default link behavior to open a new tab

### 1.1.29 - 8/17/2022

* bug fix for translating tags in refine panel

### 1.1.28 - 8/16/2022

* bug fix for icon size

### 1.1.27 - 8/16/2022

* fixes for refine panel css spacing

### 1.1.26 - 8/16/2022

* fixes css of Apply Filters button in Mobile

### 1.1.25 - 8/15/2022

* fixes appLink

### 1.1.24 - 8/15/2022

* fix for initial services routing bug

### 1.1.23 - 7/28/2022

* ui changes in refine panel

### 1.1.22 - 7/22/2022

* cleans up searchBar code

### 1.1.21 - 7/21/2022

* splits i18n file into separate language files

### 1.1.20 - 7/21/2022

* opens refine panel when view list is clicked if not mobile
* makes independent groups (radio buttons) also affect refine results

### 1.1.19 - 7/12/2022

* fixes bug with finding languages for i18n

### 1.1.18 - 7/11/2022

* allows routing by language selected

### 1.1.17 - 7/8/2022

* fixes z-index of address search bar to be beneath the language dropdown

### 1.1.16 - 7/7/2022

* fixes bug where wrong expandCollapse stays open when you search an address

### 1.1.15 - 7/7/2022

* allows address marker color to be settable

### 1.1.14 - 7/7/2022

* changes color of address marker to purple, fixes length of address search bar issues

### 1.1.13 - 7/6/2022

* fixes sorting of locations alphabetically and numerically

### 1.1.12 - 7/6/2022

* fixes padding in non-mobile refine panel

### 1.1.11 - 7/5/2022

* fixes padding in mobile refine panel

### 1.1.10 - 6/30/2022

* fixes refine panel issues for categoryField_value app like Food Finder

### 1.1.9 - 6/30/2022

* cleans up major mobile ux issues

### 1.1.8 - 6/28/2022

* fixes bug with app that has no tooltips

### 1.1.7 - 6/28/2022

* fixes bug with tooltips for larger checkbox label

### 1.1.6 - 6/28/2022

* fixes tooltips for multiline option

### 1.1.5 - 6/27/2022

* makes tooltips in checkbox category label work

### 1.1.4 - 6/27/2022

* removes old i18n Banner entirely, fixes bug with header placement on phila-ui lang selector

### 1.1.3 - 6/21/2022

* fixes bug with categoryField_value apps and routing

### 1.1.2 - 6/21/2022

* uses phila-ui for i18n
* makes tooltips in mobile permanent

### 1.1.1 - 5/27/2022

* cleans up mobile screen css

### 1.1.0 - 5/26/2022

* allows retractableRefine option

### 1.0.10 - 2/22/2022

* fixes small issues with accessibility

### 1.0.9 - 2/18/2022

* fixes issues with z-index of input over map, placement of i18n globe

### 1.0.8 - 2/17/2022

* allows @phila/phila-ui radio buttons in refine panel that work with i18n

### 1.0.7 - 2/15/2022

* makes it so that the address/keyword input can be for addresses only

### 1.0.6 - 1/20/2022

* fixes bug with loading app filtered when coordinates are projected

### 1.0.5 - 1/20/2022

* uses pvm 3.1.4, fixing z-index issues
* fixes longstanding bug with loading the app filtered and then unfiltering

### 1.0.4 - 1/19/2022

* uses pvm 3.1.3, fixes placement of text in mapbox popups

### 1.0.3 - 1/19/2022

* uses pvm 3.1.2 which fixes circle markers and popups
* cleans up old scss and vestigial files

### 1.0.2 - 1/18/2022

* uses new commits of pvd and pvm
* fixes scrollbar issues

### 1.0.1 - 9/20/2021

* fixes tag searching

### 1.0.0 - 8/20/2021

* uses @phila/phila-ui, stops using @phila/vue-comps

### 0.6.0 - 6/10/2021

* fixes refine for Multiple Field Groups apps

### 0.5.15 - 3/30/2021

* removes undefined boxes from refine panel

### 0.5.14 - 2/9/2021

* fixes bug in RefinePanel.vue if refine value is a string

### 0.5.13 - 2/8/2021

* adds fuse.js, uses it on keyword search

### 0.5.12 - 11/24/2020

* hides tags label in default expand-collapse-content if there are none

### 0.5.11 - 11/24/2020

* allows tags types to be set in config

### 0.5.10 - 11/23/2020

* makes any categoryField_value app use radio buttons instead of checkboxes
* makes filtering using multiple checkboxes use an AND query, to reduce results if more boxes are clicked

### 0.5.9 - 10/23/2020

* fixes githubs actions for push to npmjs

### 0.5.8 - 10/23/2020

* uses pvc 2.1.19
* uses pvd 1.4.4
* uses github actions for push to npmjs

### 0.5.7 -10/9/2020

* changes for adding sections to the voting site

### 0.5.6 - 10/8/2020

* adds "cityOfPhiladelphia" to pinboard built in i18n values

### 0.5.5 - 10/8/2020

* makes vue-gtag work for all resource finders

### 0.5.4 - 10/8/2020

* adds vue-gtag package and tags events

### 0.5.3 - 10/7/2020

* uses upgraded vue libraries:
    * @phila/vue-mapping 2.2.9
    * @phila/vue-comps 2.1.15
    * @phila/vue-datafetch 1.4.3

### 0.5.2 - 9/29/2020

* fixes issues with i18n when you use fewer languages

### 0.5.1 - 9/29/2020

* updates packages, small changes for voting finder

### 0.5.0 - 8/28/2020

* uses pvd and pvm releases that do not import leaflet unless needed

### 0.4.8 - 8/14/2020

* fixes bugs with i18n in refine panel, info circles in refine panel

### 0.4.7 - 8/14/2020

* fixes bug with point color

### 0.4.6 - 6/25/2020

* fixes css issues

### 0.4.5 - 6/17/2020

* fixes bug with missing latlng

### 0.4.4 - 6/17/2020

* fixes bug with font awesome marker placement in mapbox map

### 0.4.3 - 6/16/2020

* fixes keyword search when keyword is the first option

### 0.4.2 - 6/16/2020

* fixes keyword search when keyword is the only option

### 0.4.1 - 6/16/2020

* fixes search by keywords

### 0.4.0 - 6/16/2020

* moves up minor version to test npm

### 0.3.10 - 6/16/2020

* uses mapbox FontAwesomeMarker.vue from @phila/vue-mapping

### 0.3.9 - 6/15/2020

* fixes issues with data rows that are missing geometries

### 0.3.8 - 6/14/2020

* uses new releases of vue packages, uses airtable sources, mapbox styles hosted by mapbox

### 0.3.7 - 6/9/2020

* uses pvm 2.1.5, with many new mapbox features added

### 0.3.6 - 5/27/2020

* upgrades all packages

### 0.3.5 - 5/22/2020

* adds to footer

### 0.3.4 - 5/22/2020

* adds all kinds of alert functionality

### 0.3.3 - 5/18/2020

* fixes tiny bug with custom greeting

### 0.3.2 - 5/18/2020

* fixes small css issues and bugs

### 0.3.1 - 5/18/2020

* fixes small issues to make new changes compatible with original pinboard apps

### 0.3.0 - 5/15/2020

* uses @phila/vue-comps 2.1.2
* adds major changes to refine panel options

### 0.2.0 - 5/5/2020

* uses minor updates to libraries:
  * @phila/vue-comps 2.1.1
  * @phila/vue-mapping 2.1.1
  * @phila/vue-datafetch 1.2.0

### 0.1.18 - 2/3/2020

* pushes to @phila/pinboard* uses new locations for phila libraries:
  * @phila/vue-comps 2.0.9
  * @phila/vue-mapping 2.0.5
  * @phila/vue-datafetch 1.1.7
* pushes to @phila/pinboard instead of @philly/pinboard

### 0.1.17 - 12/16/2019
* Adds how to use content.

### 0.1.16 - 11/04/2019

* Uses pvc 1.0.47

### 0.1.15 - 10/30/2019
* Adds new fields + accessibility features

### 0.1.14 - 10/24/2019

* adds all upgrades that depedabot put into separate pull requests

### 0.1.13 - 10/17/2019

* Uses pvm 1.0.43 which fixes VectorMarker updating - allows more points to be used on the pinboard
* Uses pvc 1.0.42

### 0.1.12 - 10/9/2019

* Uses new releases of @philly libraries which ran upgrades
  * Uses @philly/vue-comps 1.0.41
  * Uses @philly/vue-mapping 1.0.41
  * Uses new restructured pvd (which also ran upgrades)
    * Uses @philly/vue-datafetch 0.0.27

### 0.1.11 - 9/6/2019

* Uses new releases of @philly libraries which ran upgrades
  * Uses @philly/vue-comps 1.0.37
  * Uses @philly/vue-mapping 1.0.36
  * Uses @philly/vue-datafetch 0.0.24

### 0.1.10 - 9/6/2019

* release that had to be replaced right away

### 0.1.9 - 8/9/2019

* Uses new releases of @philly libraries which ran upgrades
  * Uses @philly/vue-comps 1.0.36
  * Uses @philly/vue-mapping 1.0.35
  * Uses @philly/vue-datafetch 0.0.22
