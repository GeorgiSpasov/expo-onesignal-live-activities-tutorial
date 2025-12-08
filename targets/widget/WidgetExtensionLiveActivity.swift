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
