const { withInfoPlist, withXcodeProject, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const SCENE_DELEGATE_H = `#import <UIKit/UIKit.h>

@interface SceneDelegate : UIResponder <UIWindowSceneDelegate>
@property (strong, nonatomic) UIWindow *window;
@end
`;

const SCENE_DELEGATE_M = `#import "SceneDelegate.h"

@implementation SceneDelegate

- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)connectionOptions {
  if (![scene isKindOfClass:[UIWindowScene class]]) {
    return;
  }
  UIWindowScene *windowScene = (UIWindowScene *)scene;
  id<UIApplicationDelegate> appDelegate = [UIApplication sharedApplication].delegate;
  if (appDelegate && [appDelegate respondsToSelector:@selector(window)]) {
    UIWindow *existingWindow = [appDelegate window];
    if (existingWindow) {
      existingWindow.windowScene = windowScene;
      self.window = existingWindow;
      [existingWindow makeKeyAndVisible];
    }
  }
}

- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)URLContexts {
  id<UIApplicationDelegate> appDelegate = [UIApplication sharedApplication].delegate;
  if (!appDelegate || ![appDelegate respondsToSelector:@selector(application:openURL:options:)]) {
    return;
  }
  for (UIOpenURLContext *context in URLContexts) {
    [appDelegate application:[UIApplication sharedApplication] openURL:context.URL options:@{}];
  }
}

@end
`;

module.exports = function withSceneDelegate(config) {
  config = withInfoPlist(config, (config) => {
    config.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          {
            UISceneConfigurationName: 'Default Configuration',
            UISceneDelegateClassName: 'SceneDelegate',
          },
        ],
      },
    };
    return config;
  });

  config = withDangerousMod(config, [
    'ios',
    async (config) => {
      const projectName = config.modRequest.projectName;
      const targetDir = path.join(config.modRequest.platformProjectRoot, projectName);
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'SceneDelegate.h'), SCENE_DELEGATE_H);
      fs.writeFileSync(path.join(targetDir, 'SceneDelegate.m'), SCENE_DELEGATE_M);
      return config;
    },
  ]);

  config = withXcodeProject(config, (config) => {
    const project = config.modResults;
    const projectName = config.modRequest.projectName;
    const target = project.getFirstTarget().uuid;
    const mainGroup = project.getFirstProject().firstProject.mainGroup;

    project.addSourceFile(`${projectName}/SceneDelegate.m`, { target }, mainGroup);
    return config;
  });

  return config;
};
