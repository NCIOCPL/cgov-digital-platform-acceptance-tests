Feature: As a cms user I want to be able to create Press Release content type to promote Press Release

    Scenario: User is adding new press release content type
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "author"
        And user clicks "Log in" button
        Then user is logged in and the user name "author" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        And user clicks on "Add content" action button
        And user clicks on "Press Release" content type
        Then page title is "Create Press Release"
        When user selects test site section
        And user fills out the following fields
            | fieldLabel               | value                                            | field_name                     |
            | Pretty URL               | press-release                                    | field_pretty_url               |
            | Page Title               | Automated Test Press Release                     | title                          |
            | Subtitle                 | Automated Test Press Release - Subtitle          | field_subtitle                 |
            | Press Release Type       | Automated Test - NCI Press Release               | field_press_release_type       |
            | Browser Title            | Automated Test Press Release - Browser Title     | field_browser_title            |
            | Card Title               | Automated Test Press Release - Card Title        | field_card_title               |
            | Meta Description         | Automated Test Press Release Meta Description    | field_page_description         |
            | Feature Card Description | Automated Test Press Release - Feature Card Desc | field_feature_card_description |
        And user enters "Press Release List Description" into "List Description" text field
        And user fills out "Body" text area with "This is a description of press release content type."
        And user selects 1 Lead Image from the list of images
        And browser waits
        And user remembers the source of selected lead image for further verification
        And user selects 3 Promotional Image from the list of images
        And browser waits
        And user remembers the source of selected promo image for further verification
        And user selects "Posted Date" checkbox
        And user selects "Reviewed Date" checkbox
        And user selects "Updated Date" checkbox
        And user selects "Display" from "Public Use Text" dropdown
        And user selects "Review" from "Save as" dropdown
        When user saves the content page

    Scenario: editor is publishing content
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "editor"
        And user clicks "Log in" button
        Then user is logged in and the user name "editor" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        And user clicks on title with url "press-release" from the list of content
        And user clicks on the tool bar status button "Review"
        And user selects "Publish" from workflow actions
        And browser waits

    Scenario: Verify newly created content
        Given user is navigating to the front end site with path site section plus "press-release"
        Then page title is "Automated Test Press Release"
        And "Posted:Updated:Reviewed:" date is displaying today's date
        And Contact "NIH Press Office" link has a href "mailto:nihpress@nih.gov"
        And description reads "This is a description of press release content type."
        And the lead image for press release is matching the earlier selected image
        And public use text has a link "Reuse of NCI Information" with href "/policies/copyright-reuse"
        And the page contains meta tags with the following names
            | name        | content                                       |
            | description | Automated Test Press Release Meta Description |
        Given user is navigating to the front end site plus "news-events"
        Then "Automated Test Press Release" is a link with href that contains site section and "/press-release"
        And today date is displayed in format "month dd,yyyy"
        And the list item description reads "Press Release List Description"
        And the promotional image for press release is matching the earlier selected image


    Scenario: Edit and republish press release content type
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "editor"
        And user clicks "Log in" button
        Then user is logged in and the user name "editor" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        And user clicks on title with url "press-release" from the list of content
        And user clicks on the tool bar status button "Published"
        And user clicks "View in edit form" button from other actions
        And user clears out "Pretty URL" field
        And user clears out "Page Title" field
        And user clears out "Subtitle" field
        And user clears out "Press Release Type" field
        And user clears out "Meta Description" field
        And user clears out "Feature Card Description" field
        And user clears out "Card Title" field
        And user fills out the following fields
            | fieldLabel               | value                                                   | field_name                     |
            | Pretty URL               | press-release-edited                                    | field_pretty_url               |
            | Page Title               | Automated Test Press Release Edited                     | title                          |
            | Subtitle                 | Automated Test Press Release - Subtitle Edited          | field_subtitle                 |
            | Press Release Type       | Automated Test - NCI Press Release Edited               | field_press_release_type       |
            | Card Title               | Automated Test Press Release - Card Title Edited        | field_card_title               |
            | Meta Description         | Automated Test Press Release Meta Description Edited    | field_page_description         |
            | Feature Card Description | Automated Test Press Release - Feature Card Desc Edited | field_feature_card_description |
        And user removes the Lead Image
        And browser waits
        And user selects 2 Lead Image from the list of images
        And browser waits
        And user remembers the source of selected lead image for further verification
        And browser waits
        And user removes the Promotional Image
        And browser waits
        And user selects 4 Promotional Image from the list of images
        And browser waits
        And user remembers the source of selected promo image for further verification
        And user selects "Do Not Display" from "Public Use Text" dropdown
        When user saves the content page
        And user clicks on the tool bar status button "Editing"
        And user selects "Submit for Review" from workflow actions
        And user clicks on the tool bar status button "Post-Publication Review"
        And user selects "Publish" from workflow actions


    Scenario: Verify edited content
        Given user is navigating to the front end site with path site section plus "press-release-edited"
        Then page title is "Automated Test Press Release Edited"
        And the lead image for press release is matching the earlier selected image
        And public use text is not displayed
        And the page contains meta tags with the following names
            | name        | content                                              |
            | description | Automated Test Press Release Meta Description Edited |
        Given user is navigating to the front end site plus "news-events"
        Then "Automated Test Press Release Edited" is a link with href that contains site section and "/press-release-edited"
        And today date is displayed in format "month dd,yyyy"
        And the promotional image for press release is matching the earlier selected image

    Scenario: Add a featured item to mini landing page
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "editor"
        And user clicks "Log in" button
        Then user is logged in and the user name "editor" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        And user clicks on the title with url "mini-landing-page-test-promo" from the list of content
        And user clicks on the tool bar status button "Published"
        And user clicks "View in edit form" button from other actions
        And user selects the "Add NCIDS Optional Heading 3 Feature Card Row" from the Contents dropdown
        And user fills out the following fields
            | fieldLabel | value              | field_name                                                            |
            | Heading    | 3 Feature Card Row | field_landing_contents[0][subform][field_container_heading][0][value] |
        And user clicks on "Featured Item" in the NCIDS internal card
        And browser waits
        And user clicks on "Select content" button item
        And browser waits
        And user selects "Automated Test Press Release Edited" item from main page content
        And user clicks on "Select content" button to select item
        And browser waits
        And "Automated Test Press Release Edited" had been selected
        Then user saves the content page
        And user clicks on the tool bar status button "Editing"
        And user selects "Submit for Review" from workflow actions
        And user clicks on the tool bar status button "Post-Publication Review"
        And user selects "Publish" from workflow actions

    Scenario: Verify promo image and card titles in mini landing page
        Given user is navigating to the front end site with path site section plus "mini-landing-page-test-promo"
        Then page title is "Test Resource Mini Landing Page"
        And the promo image is matching the earlier selected image
        And the Card Title has a link "Automated Test Press Release - Card Title Edited" with href "/about-cancer/understanding/press-release-edited"
        And feature card description reads "Automated Test Press Release - Feature Card Desc Edited"

    Scenario: Remove featured item
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "editor"
        And user clicks "Log in" button
        Then user is logged in and the user name "editor" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        And user clicks on the title with url "mini-landing-page-test-promo" from the list of content
        And user clicks on the tool bar status button "Published"
        And user clicks "View in edit form" button from other actions
        And user removes "NCIDS Optional Heading 3 Feature Card Row" section
        And user confirms removal
        And browser waits
        Then user saves the content page
        And user clicks on the tool bar status button "Editing"
        And user selects "Submit for Review" from workflow actions
        And user clicks on the tool bar status button "Post-Publication Review"
        And user selects "Publish" from workflow actions


    # translation of press release
    Scenario: Add a translation
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "editor"
        And user clicks "Log in" button
        Then user is logged in and the user name "editor" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        Then user selects "Translate" option from Operations dropdown for content with title "Automated Test Press Release Edited"
        Then page title is "Translations of Automated Test Press Release Edited"
        When user clicks on "Add" button to add translation
        Then page title is "Create Spanish translation of Automated Test Press Release Edited"
        And the following fields are displayed
            | fieldLabel               | field_name                     |
            | Pretty URL               | field_pretty_url               |
            | Page Title               | title                          |
            | Subtitle                 | field_subtitle                 |
            | Browser Title            | field_browser_title            |
            | Press Release Type       | field_press_release_type       |
            | Card Title               | field_card_title               |
            | Meta Description         | field_page_description         |
            | Feature Card Description | field_feature_card_description |
        And body was translated as "Body"
        And Remove button for image was translated as "Remove"
        And Related Resources section was translated as "Related Resources"
        And dropdown to add link under related resources was translated to start with "Add"
        And button to add citation was translated as "Add Citation"
        And current state was translated as "Current state" "Draft"
        And Change to dropdown has the following options
            | option   |
            | Draft |
            | Review   |
        And Save button was translated as "Save (this translation)"
        And preview button was translated as "Preview"
        Then user saves the content page
        And user clicks on the tool bar status button "Borrador"
        And user selects "Submit for Review" from workflow actions
        And user clicks on the tool bar status button "Review"
        And user selects "Publicar" from workflow actions

    Scenario: Verify translated content
        Given user is navigating to the front end site with spanish path "/espanol" site section plus "press-release-edited"
        Then page title is "Automated Test Press Release Edited"
        And dates were translated as follows
            | date          |
            | Publicación   |
            | Actualización |
            | Revisión      |


    Scenario: Edit and republish Spanish press release content type
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "editor"
        And user clicks "Log in" button
        Then user is logged in and the user name "editor" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        And user clicks on title with url spanish path "/espanol" site section plus "press-release-edited"
        And user clicks on the tool bar status button "Publicado"
        And user clicks "View in edit form" button from other actions
        And user clears out "Page Title" field
        And user clears out "Meta Description" field
        And user fills out the following fields
            | fieldLabel       | value                                                        | field_name             |
            | Page Title       | Automated Test Press Release Edited Spanish                  | title                  |
            | Meta Description | Automated Test Press Release Meta Description Edited Spanish | field_page_description |
        When user saves the content page
        And user clicks on the tool bar status button "Editing"
        And user selects "Submit for Review" from workflow actions
        And user clicks on the tool bar status button "Post-Publication Review"
        And user selects "Publicar" from workflow actions


    Scenario: Verify Spanish edited content
        Given user is navigating to the front end site with spanish path "/espanol" site section plus "press-release-edited"
        And browser waits
        Then page title is "Automated Test Press Release Edited Spanish"
        And the page contains meta tags with the following names
            | name        | content                                                      |
            | description | Automated Test Press Release Meta Description Edited Spanish |

    Scenario: Clean up
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "editor"
        And user clicks "Log in" button
        Then user is logged in and the user name "editor" is displayed in the toolbar
        And the tool bar appears at the top
        When user clicks on "Content" tab
        And user clicks on title with url spanish path "/espanol" site section plus "press-release-edited"
        And user clicks on the tool bar status button "Publicado"
        And user clicks "Request Archive" button from Moderation sidebar
        And user clicks on the tool bar status button "Archive Requested"
        And user clicks "Approve Archive Request" button from Moderation sidebar
        And user clicks on the tool bar status button "Archivado"
        And user clicks "View in edit form" button from other actions
        When user clicks on "Delete-translation" option button
        When user confirms "Delete Spanish translation" action
        When user clicks on "Content" tab
        And user clicks on title with url "press-release-edited" from the list of content
        And user clicks on the tool bar status button "Published"
        And user clicks "Request Archive" button from Moderation sidebar
        And user clicks on the tool bar status button "Archive Requested"
        And user clicks "Approve Archive Request" button from Moderation sidebar
        And user clicks on the tool bar status button "Archived"
        And user clicks "View in edit form" button from other actions
        When user clicks on "Delete" option button
        When user confirms "Delete" action
        When user clicks on "Content" tab
        And the content item with url "press-release-edited" does not exist in the list of content
