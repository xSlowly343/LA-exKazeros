import React from 'react';
import {Composition} from 'remotion';
import {
  YunameKazerosBanner,
  YunameKazerosBannerProps,
} from './YunameKazerosBanner';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="YunameKazerosBanner"
      component={YunameKazerosBanner}
      durationInFrames={300}
      fps={30}
      width={960}
      height={240}
      defaultProps={
        {
          siteUrl: 'sites.google.com/view/yuname',
          brandName: 'by Yuname',
        } satisfies YunameKazerosBannerProps
      }
    />
  );
};
