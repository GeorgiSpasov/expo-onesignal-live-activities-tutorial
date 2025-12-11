# Expo OneSignal Live Activities Tutorial

In this tutorial we’ll integrate **iOS Live Activities + Dynamic Island** into an **Expo** app using **OneSignal** as the service provider.

I'm not covering basic [Expo setup](https://docs.expo.dev/get-started/create-a-project/) or [OneSignal setup](https://documentation.onesignal.com/docs/en/react-native-expo-sdk-setup) because that’s already well-documented. We’ll start from an Expo project that already receives push notifications and focus only on the new pieces:

- adding a Live Activity widget extension,
- giving it a fully custom SwiftUI layout,
- and connecting it to OneSignal’s Live Activities SDK + REST API.

> **Note:** There are already several great Expo Live Activities libraries (for example, modules that ship a pre-built widget + config plugin like [expo-live-activity](https://github.com/software-mansion-labs/expo-live-activity)), but they usually come with a fixed widget layout and no first-class integration with OneSignal.

Here we’ll build the Live Activity widget from the ground up: you get full control of the Dynamic Island content, and we’ll show how to plug in a third-party framework like OneSignal, including adding the right CocoaPods to the widget target.

## Apple Targets

Live Activities run inside a **Widget Extension**, which is a separate iOS target. In a bare React Native app you would simply open Xcode → File → New → Target… and add a Widget Extension. But in Expo, the `ios/` folder is **regenerated on every prebuild**, so manually adding widget targets is not possible.

To solve this, we’ll use Evan Bacon’s fantastic library [expo-apple-targets](https://github.com/EvanBacon/expo-apple-targets). It lets us define new native Apple targets that persist across Expo prebuilds. Minimum requirements are CocoaPods **1.16.2** (Ruby 3.2.0), Xcode **16**, macOS **14+ (Sequoia)** and Expo SDK **53+**.

> **Note:** I’ve added a [compact supplement](https://github.com/GeorgiSpasov/expo-onesignal-live-activities-tutorial/blob/master/expo-live-activities.md) that demonstrates how the `expo-apple-targets` workflow aligns with OneSignal’s pure React Native Live Activity integration steps.

#### Create Apple target for the Live Activities widget

```bash
npx create-target widget
```

This command:

- creates a new folder `targets/widget` with native template code (the content of this folder persists across prebuilds and therefore can be modified). It is the equivalent of adding a Widget Extension in Xcode.
- adds the plugin `@bacons/apple-targets` to app.json.

If you are using `app.config.js`, add the plugin manually. Also set your `expo.ios.appleTeamId`.

(Optional) Rename the `targets/widget` folder to `targets/OneSignalWidget`. This way the newly added target will have more meaningful name than just 'widget'.

## OneSignal Live Activities

1. Edit `app.json` (`app.config.js`)  
   Enable Live Activities and push notifications capabilities:

   ```json
   {
     "expo": {
       "ios": {
         "appleTeamId": "your-apple-team-id",
         "infoPlist": {
           "NSSupportsLiveActivities": true, // Live Activities
           "UIBackgroundModes": ["remote-notification"] // push notifications
         },
         "entitlements": {
           "aps-environment": "development",
           "com.apple.security.application-groups": [
             "group.[your-app-bundle-id].onesignal"
           ]
         }
       },
       "plugins": [
         "@bacons/apple-targets",
         [
           "onesignal-expo-plugin",
           {
             "mode": "development",
             "devTeam": "your-apple-team-id"
           }
         ]
       ]
     }
   }
   ```

2. Add OneSignal cross-platform framework to the widget target

   Create file:

   ```bash
   targets/widget/pods.rb
   ```

   Add line:

   ```bash
   pod 'OneSignalXCFramework', '>= 5.0.0', '< 6.0'
   ```

3. Generate the Xcode project and install pods

   ```bash
   npx expo prebuild -p ios --clean
   ```

   To open the iOS workspace in the root of the project run:

   ```bash
   xed ios
   ```

   Now you can edit the native code in `expo:targets/widget` folder.

4. Create the Widget Extension Swift file for OneSignal Live Activity

   Create `targets/widget/WidgetExtensionLiveActivity.swift`:

   ```swift
    import ActivityKit
    import WidgetKit
    import SwiftUI
    import OneSignalLiveActivities

    // Your struct name might be different here
    @available(iOS 16.2, *)
    struct OneSignalWidgetLiveActivity: Widget {
        var body: some WidgetConfiguration {
            ActivityConfiguration(for: DefaultLiveActivityAttributes.self) { context in
                // Lock screen / banner UI
                VStack(alignment: .leading, spacing: 8) {
                  HStack(spacing: 6) {
                    Text(context.attributes.data["airline"]?.asString() ?? "")
                      .font(.headline)
                    Text(context.attributes.data["flightNumber"]?.asString() ?? "")
                      .font(.subheadline)
                      .foregroundStyle(.secondary)
                  }

                  // Route
                  Text("\(context.attributes.data["departureAirport"]?.asString() ?? "") → \(context.attributes.data["arrivalAirport"]?.asString() ?? "")")
                    .font(.subheadline)

                  // Departure time, gate, status
                  HStack {
                    VStack(alignment: .leading, spacing: 2) {
                      Text("Departs")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                      if let unixMs = context.state.data["departureTime"]?.asInt() {
                          let departureDate = Date(timeIntervalSince1970: TimeInterval(unixMs) / 1000)
                          Text(departureDate, style: .time)
                      } else {
                          Text("--")
                      }
                    }

                    Spacer()

                    VStack(alignment: .leading, spacing: 2) {
                      Text("Gate")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                      Text(context.state.data["gate"]?.asString() ?? "")
                        .font(.body)
                        .bold()
                    }

                    Spacer()

                    VStack(alignment: .leading, spacing: 2) {
                      Text("Status")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                            Text(context.state.data["status"]?.asString() ?? "")
                              .monospacedDigit()
                              .font(.body)
                              .bold()
                    }
                  }
                }
                .padding()

            } dynamicIsland: { context in
                DynamicIsland {
                    // Expanded UI
                    DynamicIslandExpandedRegion(.leading) {
                        Text("Leading")
                    }
                    DynamicIslandExpandedRegion(.trailing) {
                        Text("Trailing")
                    }
                    DynamicIslandExpandedRegion(.bottom) {
                      Text("Bottom")
                        // More content
                    }
                } compactLeading: {
                    Text(context.state.data["gate"]?.asString() ?? "")
                      .font(.caption2)
                      .lineLimit(1)
                } compactTrailing: {
                  if let unixMs = context.state.data["departureTime"]?.asInt() {
                    let departureDate = Date(timeIntervalSince1970: TimeInterval(unixMs) / 1000)
                    Text(departureDate, format: .dateTime.hour().minute())
                      .monospacedDigit()
                  }
                } minimal: {
                    Image(systemName: "airplane")
                }
                .widgetURL(URL(string: "http://www.apple.com"))
                .keylineTint(Color.red)
            }
        }
    }
   ```

5. Export the widget in `targets/widget/index.swift`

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

## Enable Live Activities in your react native code

```typescript
import { OneSignal, LogLevel } from "react-native-onesignal";

useEffect(() => {
  // ...
  OneSignal.initialize("YOUR_APP_ID");

  // registers DefaultLiveActivityAttributes
  OneSignal.LiveActivities.setupDefault();
}, []);
```

## Start OneSignal Live Activities

1. Start in-app (quick testing)

   ```typescript
   OneSignal.LiveActivities.startDefault(
     activityId,
     attrPayload,
     contentPayload
   );
   ```

2. Start via OneSignal REST API  
   This tutorial uses a simple airline boarding app example, which is why the sample payload includes fields such as airline, gate, and flight number. Feel free to adapt them to your own app.

   Endpoint:

   ```
   POST https://api.onesignal.com/apps/{{ONESIGNAL_APP_ID}}/activities/activity/DefaultLiveActivityAttributes
   ```

   Headers:

   ```
   Authorization: Basic {{ONESIGNAL_API_KEY}}
   Content-Type: application/json
   ```

   Sample payload:

   ```json
   {
     "include_aliases": {
       "external_id": ["test-user-id"]
     },
     "event": "start",
     "event_updates": {
       "data": {
         "gate": "B12",
         "status": "On time" // e.g. "On time", "Delayed", "Boarding"
       }
     },
     "event_attributes": {
       "data": {
         "airline": "Acme Air",
         "flightNumber": "OC815",
         "departureAirport": "SFO",
         "arrivalAirport": "LAX"
       }
     },
     "activity_id": "my-activity-id",
     "name": "OneSignal Notification Name",
     "contents": {
       "en": "English Message"
     },
     "headings": {
       "en": "English Message"
     },
     "sound": "beep.wav",
     "priority": 10
   }
   ```

- `event_attributes.data` = static values
- `event_updates.data` = mutable values you can update later


  SwiftUI usage inside the widget:

  ```swift
  Text(context.attributes.data["airline"]?.asString() ?? "")
                    .font(.headline)

  Text(context.state.data["gate"]?.asString() ?? "")
                    .font(.body)
                    .bold()
  ```

## Screenshots

Dynamic Island  
  ![Dynamic Island](./docs//dynamic_island.png)

Lock Screen   
  ![Lock Screen](./docs/lock_screen.png)

## Closing Thoughts
I hope this tutorial helps you explore how Live Activities can elevate your app’s real-time UX.
Even though there are rumors of under-display camera cutouts, the Dynamic Island is likely here to stay — it’s simply too useful as a system-wide interaction surface.

On the Android side, something similar is emerging: Rich Ongoing Notifications / Live Updates in Android 16 offer a comparable persistent activity experience.