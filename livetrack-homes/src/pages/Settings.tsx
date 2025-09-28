import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Settings as SettingsIcon, Database, Palette, Bell } from "lucide-react";

const Settings = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <SettingsIcon className="w-6 h-6" />
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">
          Configure your dashboard preferences and data sources
        </p>
      </div>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Appearance
          </CardTitle>
          <CardDescription>
            Customize the look and feel of your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="theme-toggle" className="text-base font-medium">
                Theme
              </Label>
              <p className="text-sm text-muted-foreground">
                Choose your preferred color scheme
              </p>
            </div>
            <ThemeToggle />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="sidebar-mini" className="text-base font-medium">
                Compact Sidebar
              </Label>
              <p className="text-sm text-muted-foreground">
                Start with collapsed sidebar by default
              </p>
            </div>
            <Switch id="sidebar-mini" />
          </div>
        </CardContent>
      </Card>

      {/* Data Source Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Data Source
          </CardTitle>
          <CardDescription>
            Configure your Google Sheets connection and refresh settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sheets-url">Google Sheets URL</Label>
            <Input
              id="sheets-url"
              value="https://docs.google.com/spreadsheets/d/1jrpQXGmwnMlTD8sKHjvNpmrTwMblxEQ5WF0hP0AlI5s/export?format=csv"
              className="text-xs"
              readOnly
            />
            <p className="text-xs text-muted-foreground">
              Currently connected to your housing data source
            </p>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="auto-refresh" className="text-base font-medium">
                Auto Refresh
              </Label>
              <p className="text-sm text-muted-foreground">
                Automatically refresh data every 5 minutes
              </p>
            </div>
            <Switch id="auto-refresh" defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notifications
          </CardTitle>
          <CardDescription>
            Control when and how you receive updates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="data-updates" className="text-base font-medium">
                Data Update Notifications
              </Label>
              <p className="text-sm text-muted-foreground">
                Get notified when data is refreshed
              </p>
            </div>
            <Switch id="data-updates" defaultChecked />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="error-alerts" className="text-base font-medium">
                Error Alerts
              </Label>
              <p className="text-sm text-muted-foreground">
                Show notifications for data loading errors
              </p>
            </div>
            <Switch id="error-alerts" defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4 pt-4">
        <Button>Save Changes</Button>
        <Button variant="outline">Reset to Defaults</Button>
      </div>
    </div>
  );
};

export default Settings;