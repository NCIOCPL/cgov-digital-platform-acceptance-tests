Feature: Author and publish PDQ Drug Information Summaries

    Scenario: Publish a single drug summary
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "siteadmin"
        And user clicks "Log in" button
        Then user is logged in and the user name "siteadmin" is displayed in the toolbar
        When user clicks on "Content" tab
        And user clicks on "Add content" action button
        And user clicks on "PDQ Drug Information Summary" content type
        Then page title is "Create PDQ Drug Information Summary"
        When user selects test site section
        And user fills out the following fields
            | fieldLabel             | value                        | field_name                  |
            | Pretty URL             | test-dis-single              | field_pretty_url            |
            | Page Title             | Automated Single Drug        | title                       |
            | Browser Title          | Single Drug Browser Title    | field_browser_title         |
            | Meta Description       | Single drug test description | field_page_description      |
            | CDR ID                 | 987654321                    | field_pdq_cdr_id            |
            | Pronunciation Key      | SIN-gul drug                 | field_pdq_pronunciation_key |
            | Pronunciation Audio ID | 123456                       | field_pdq_audio_id          |
        And user enters "Single drug introduction." as intro text
        And user selects "Single Drug" from "Drug Info Type" dropdown
        And user fills out the following fields
            | fieldLabel       | value                                       | field_name               |
            | US Brand Name(s) | Test Single Brand                           | field_us_brand_name      |
            | URL              | https://dailymed.nlm.nih.gov/dailymed/      | field_fda_drug_label_url |
        And user enters "Article Heading Single Drug" as 1 body section heading
        And user fills out 1 "Body" text area with "Single drug body content."
        And user sets DIS dates to "2020-01-02", "2021-02-03", and "2022-03-04"
        And user checks "Reviewed Date" checkbox
        And user clicks on dropdown button toggle to view all Related Resources types
        And user selects "Add External Link" related resource item
        Then "External Link" section appears
        And user fills out the following fields
            | fieldLabel | value                   | field_name                                                |
            | Link       | https://www.cancer.gov/ | field_related_resources[0][subform][field_external_link]  |
            | Title      | Single drug resource    | field_related_resources[0][subform][field_override_title] |
        And user selects "Display" from "Public Use Text" dropdown
        And user selects "Review" from "Save as" dropdown
        Then user saves the content page
        And user clicks on the tool bar status button "Review"
        And user clicks "Publish" button from Moderation sidebar
        Given user is navigating to the front end site with path site section plus "test-dis-single"
        Then DIS URL is site section plus "test-dis-single"
        Then page title is "Automated Single Drug"
        And the title tag should be "Single Drug Browser Title - NCI"
        And the page contains meta tags with the following names
            | name        | content                      |
            | description | Single drug test description |
        And DIS intro text reads "Single drug introduction."
        And 1 section heading reads "Article Heading Single Drug"
        And 1 description reads "Single drug body content."
        And DIS pronunciation is "SIN-gul drug" with audio ID "123456"
        And DIS single drug brand is "Test Single Brand" with FDA label "https://dailymed.nlm.nih.gov/dailymed/"
        And DIS displayed date is "Reviewed:" "March 4, 2022"
        And Related Resources section contains the following links
            | title                | link                    |
            | Single drug resource | https://www.cancer.gov/ |
        And DIS public use text links to "/policies/copyright-reuse"
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "siteadmin"
        And user clicks "Log in" button
        And user clicks on "Content" tab
        And user clicks on title with url "test-dis-single" from the list of content
        And user clicks on the tool bar status button "Published"
        And user clicks "Request Archive" button from Moderation sidebar
        And user clicks on the tool bar status button "Archive Requested"
        And user clicks "Approve Archive Request" button from Moderation sidebar
        And user clicks on the tool bar status button "Archived"
        And user clicks "View in edit form" button from other actions
        And user clicks on "Delete" option button
        And user confirms "Delete" action
        And user clicks on "Content" tab
        And the content item with url "test-dis-single" does not exist in the list of content

    Scenario: Publish a drug combination summary
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "siteadmin"
        And user clicks "Log in" button
        Then user is logged in and the user name "siteadmin" is displayed in the toolbar
        When user clicks on "Content" tab
        And user clicks on "Add content" action button
        And user clicks on "PDQ Drug Information Summary" content type
        Then page title is "Create PDQ Drug Information Summary"
        When user selects test site section
        And user fills out the following fields
            | fieldLabel       | value                             | field_name             |
            | Pretty URL       | test-dis-combination              | field_pretty_url       |
            | Page Title       | Automated Drug Combination        | title                  |
            | Browser Title    | Drug Combination Browser Title    | field_browser_title    |
            | Meta Description | Drug combination test description | field_page_description |
            | CDR ID           | 987654322                         | field_pdq_cdr_id       |
        And user enters "Combination introduction." as intro text
        And user selects "Drug Combo" from "Drug Info Type" dropdown
        And user enters "Test Drug A and Test Drug B" as DIS drugs in combination
        And user enters "Article Heading Combination" as 1 body section heading
        And user fills out 1 "Body" text area with "Combination body content."
        And user sets DIS dates to "2020-01-02", "2021-02-03", and "2022-03-04"
        And user checks "Updated Date" checkbox
        And user clicks on dropdown button toggle to view all Related Resources types
        And user selects "Add External Link" related resource item
        Then "External Link" section appears
        And user fills out the following fields
            | fieldLabel | value                   | field_name                                                |
            | Link       | https://www.cancer.gov/ | field_related_resources[0][subform][field_external_link]  |
            | Title      | Combination resource    | field_related_resources[0][subform][field_override_title] |
        And user selects "Display" from "Public Use Text" dropdown
        And user selects "Review" from "Save as" dropdown
        Then user saves the content page
        And user clicks on the tool bar status button "Review"
        And user clicks "Publish" button from Moderation sidebar
        Given user is navigating to the front end site with path site section plus "test-dis-combination"
        Then DIS URL is site section plus "test-dis-combination"
        Then page title is "Automated Drug Combination"
        And the title tag should be "Drug Combination Browser Title - NCI"
        And the page contains meta tags with the following names
            | name        | content                           |
            | description | Drug combination test description |
        And DIS intro text reads "Combination introduction."
        And 1 section heading reads "Article Heading Combination"
        And 1 description reads "Combination body content."
        And DIS drugs in combination read "Test Drug A and Test Drug B"
        And DIS displayed date is "Updated:" "February 3, 2021"
        And Related Resources section contains the following links
            | title                | link                    |
            | Combination resource | https://www.cancer.gov/ |
        And DIS public use text links to "/policies/copyright-reuse"
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "siteadmin"
        And user clicks "Log in" button
        And user clicks on "Content" tab
        And user clicks on title with url "test-dis-combination" from the list of content
        And user clicks on the tool bar status button "Published"
        And user clicks "Request Archive" button from Moderation sidebar
        And user clicks on the tool bar status button "Archive Requested"
        And user clicks "Approve Archive Request" button from Moderation sidebar
        And user clicks on the tool bar status button "Archived"
        And user clicks "View in edit form" button from other actions
        And user clicks on "Delete" option button
        And user confirms "Delete" action
        And user clicks on "Content" tab
        And the content item with url "test-dis-combination" does not exist in the list of content
