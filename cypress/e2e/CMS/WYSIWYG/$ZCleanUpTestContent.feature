Feature: Delete shared content created by this CMS test run

    Background: Sign in to the CMS
        Given user is navigating to "/user/login?show_login_fields=true"
        When user enters credentials of "siteadmin"
        And user clicks "Log in" button
        Then user is logged in and the user name "siteadmin" is displayed in the toolbar

    Scenario Outline: Remove a shared page if it was created
        When user removes the shared page "<title>" with URL "<slug>" if present

        Examples:
            | title                             | slug                         |
            | Article to test Related Resources | article                      |
            | Test Resource Mini Landing Page   | mini-landing-page-test-promo |

    Scenario: Remove the shared file if it was created
        When user removes the shared file "Test File for Related Resources" with URL "test-file" if present

    Scenario Outline: Remove a shared image if it was created
        When user removes the shared image "<name>" if present

        Examples:
            | name                 |
            | Automated Test Image |
            | NCIDS Image          |
