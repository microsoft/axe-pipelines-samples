// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.
import * as webdriver from 'selenium-webdriver';
import * as chrome from 'selenium-webdriver/chrome';
import * as firefox from 'selenium-webdriver/firefox';
import * as path from 'path';

export function createWebdriverFromEnvironmentVariableSettings(): webdriver.ThenableWebDriver {
    // Selenium WebDriver implementations generally require that you use a version of the webdriver
    // that exactly matches the version of the browser it is driving.
    //
    // Some Azure Pipelines build agents come pre-installed with common browsers and their matching
    // webdriver versions. To detect whether pre-installed webdrivers are available, we check for
    // whether the environment variables ChromeWebDriver and GeckoWebDriver are defined; the
    // vmImages we use in azure-pipelines.yml come with those environment variables pre-set.
    // See https://docs.microsoft.com/en-us/azure/devops/pipelines/test/continuous-test-selenium
    //
    // For local development, where most developers won't have webdrivers pre-installed, we fall
    // back to the chromedriver and geckodriver npm packages, which come bundled with one particular
    // version of the corresponding webdrivers. These packages need to be kept up to date over time
    // with the current stable versions of Chrome/Firefox. This strategy means individual developers
    // on your team won't have to manually keep separate global webdriver installations up to date.
    const executableSuffix = process.platform === 'win32' ? '.exe' : '';

    const azurePipelinesAgentChromeDriverPath = webdriverPathFromEnvVar('ChromeWebDriver', `chromedriver${executableSuffix}`);
    const chromeDriverPath = azurePipelinesAgentChromeDriverPath || require('chromedriver').path;

    const azurePipelinesAgentGeckoDriverPath = webdriverPathFromEnvVar('GeckoWebDriver', `geckodriver${executableSuffix}`);
    const geckoDriverPath = azurePipelinesAgentGeckoDriverPath || require('geckodriver').path;

    // Headless browsers generally use small window sizes by default. Some of the axe checks require
    // elements to be present in the viewport to be assessable, so using a viewport size based on your
    // most common usage is a good idea to prevent axe from having to do extra work to scroll items into
    // view and avoid issues with elements not fitting into the viewport.
    const windowSize = {width: 1920, height: 1080};
    // Optionally pin the Firefox executable (for example, when the default "firefox" on PATH is a Snap
    // package that a regular geckodriver can't launch).
    const firefoxOptions = new firefox.Options().addArguments('-headless').windowSize(windowSize);
    if (process.env.FIREFOX_BINARY) {
        firefoxOptions.setBinary(process.env.FIREFOX_BINARY);
    }
 
    return new webdriver.Builder()
        // forBrowser sets the *default* browser the tests will use. You can override the defaults
        // by setting the SELENIUM_BROWSER environment variable. This project's package.json includes
        // two npm run scripts ("test:firefox" and "test:chrome") that show examples of using this.
        .forBrowser('chrome')
        .setChromeService(new chrome.ServiceBuilder(chromeDriverPath))
        // You can run accessibility scans on head-ful browsers, too; we recommend using headless
        // browsers unless your project strictly requires head-ful testing, since it will generally
        // be faster, more reliable, and easier to run in non-graphical environments (eg, Docker).
        .setChromeOptions(new chrome.Options().addArguments('-headless').windowSize(windowSize) as chrome.Options)
        .setFirefoxService(new firefox.ServiceBuilder(geckoDriverPath))
        .setFirefoxOptions(firefoxOptions)
        .build();
}

// selenium-webdriver expects paths like "C:\webdrivers-dir\webdriver.exe", but the Azure Pipelines
// environment variables are in form "C:\webdrivers-dir" - this formats them like Selenium expects
function webdriverPathFromEnvVar(directoryEnvironmentVariable: string, binary: string): (string | null) {
    const directory = process.env[directoryEnvironmentVariable];
    return directory ? path.join(directory, binary) : null;
}
