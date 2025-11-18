@echo off
REM Test Deep Links for Kawach Auto-Activation
REM Make sure your app is installed and device/emulator is connected

echo ==========================================
echo Kawach Deep Link Testing Script
echo ==========================================
echo.

REM Test 1: Normal HTTPS URL
echo Test 1: Opening HTTPS URL (Google)
adb shell am start -W -a android.intent.action.VIEW -d "https://google.com" com.urldetect
echo √ Sent https://google.com
echo.
timeout /t 3 /nobreak >nul

REM Test 2: Suspicious URL
echo Test 2: Opening potentially suspicious URL
adb shell am start -W -a android.intent.action.VIEW -d "https://bit.ly/test123" com.urldetect
echo √ Sent https://bit.ly/test123
echo.
timeout /t 3 /nobreak >nul

REM Test 3: Custom scheme
echo Test 3: Opening with custom urldetect:// scheme
adb shell am start -W -a android.intent.action.VIEW -d "urldetect://example.com" com.urldetect
echo √ Sent urldetect://example.com
echo.
timeout /t 3 /nobreak >nul

REM Test 4: HTTP URL
echo Test 4: Opening HTTP URL
adb shell am start -W -a android.intent.action.VIEW -d "http://example.org" com.urldetect
echo √ Sent http://example.org
echo.

echo ==========================================
echo Testing Complete!
echo ==========================================
echo.
echo Expected Behavior:
echo - App should open automatically
echo - Kawach should analyze each URL
echo - Show phishing warning OR redirect to browser
echo.
echo Check your device/emulator to verify!
pause

