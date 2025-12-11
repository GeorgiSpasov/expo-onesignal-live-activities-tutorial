This guide begins where Part 2 of the [Cross-platform Live Activity SDK setup](https://documentation.onesignal.com/docs/en/cross-platform-live-activity-setup#3-create-activity-widget) ends.

3. Create Activity Widget in Expo

   3.1. Update app.json

   ```json
   {
     "expo": {
       "ios": {
         "infoPlist": {
           "NSSupportsLiveActivities": true, // Supports Live Activities
           "UIBackgroundModes": ["remote-notification"] // For push notifications
         }
       }
     }
   }
   ```

   3.2. Create a Widget Extension
   Since Expo's prebuild overwrites the ios folder you cannot add the Widget Extension directly to the Xcode workspace. Instead you can use [expo-apple-targets](https://github.com/EvanBacon/expo-apple-targets).

   ```bash
   npx create-target widget
   ```

   You can delete the template files and their exports in `index.swift`.

   ```bash
   rm -rf targets/widget/WidgetControl.swift targets/widget/widgets.swift targets/widget/AppIntent.swift
   ```

   In app.json add to plugins @bacons/apple-targets.

   3.3. Add the OneSignalXCFramework

   In the generated target/widget folder add a **pods.rb** file and in it this line:

   ```
   pod 'OneSignalXCFramework', '>= 5.0.0', '< 6.0'
   ```

4. Setup the LiveActivity.swift file

   Targets that support App Groups will automatically use the value of ios.entitlements['com.apple.security.application-groups'] from your app.json if it exists.
   You can override this by defining your own entitlements['com.apple.security.application-groups'] array in expo-target.config.js.

   Entry point of the widget target is targets/widget/index.swift. There you can register your widget.

   ```swift
     import WidgetKit
     import SwiftUI

     @main
     struct exportWidgets: WidgetBundle {
       var body: some Widget {
         // Export widgets here
         OneSignalWidgetLiveActivity()
       }
     }
   ```
5. (Optional) Rename the targets/widget folder to targets/OneSignalWidget. This way the newly added target will have more meaningful name than just 'widget'.

Continue with [Test the Live Activity](https://documentation.onesignal.com/docs/en/cross-platform-live-activity-setup#test-the-live-activity)