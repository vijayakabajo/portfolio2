import React from "react";
import { GitHubCalendar } from "react-github-calendar";
import { RiGithubLine } from "react-icons/ri";
import { useTheme } from "../../ThemeContext";

const GithubCard = () => {
  const { theme } = useTheme();

  return (
    <div className="h-full flex flex-col justify-between gap-3">
      <div className="flex justify-between items-center mb-1 lg:mb-0">
        <span className="text-sm uppercase tracking-widest opacity-80">
          GitHub Contributions
        </span>

        <RiGithubLine className="w-3.5 h-3.5 lg:w-4 lg:h-4 opacity-40" />
      </div>

      <div className="w-full max-w-full overflow-x-auto">
        <a
          href="https://github.com/vijayakabajo"
          target="_blank"
          rel="noopener noreferrer"
        >
          <GitHubCalendar
            username="vijayakabajo"
            errorMessage="Activity unavailable. Open Vijay’s GitHub profile."
            blockSize={10}
            blockMargin={3}
            fontSize={10}
            showTotalCount={false}
            showColorLegend={false}
            colorScheme={theme}
          />
        </a>
      </div>
    </div>
  );
};

export default GithubCard;
