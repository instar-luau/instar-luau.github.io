const ARCHIVE = "instar-cli-x86_64-unknown-linux-gnu.tar.xz"

const INSTALLERS = [
    [source, destination];
    [instar-cli-installer.sh, install.sh]
    [instar-cli-installer.ps1, install.ps1]
]

def main []: nothing -> string {
    let output = "dist" | path expand --strict
    let directory = mktemp --directory
    let patterns = [$ARCHIVE $"($ARCHIVE).sha256" ...$INSTALLERS.source] | each {|name| [--pattern $name] } | flatten

    gh release download --repo instar-luau/instar --dir $directory ...$patterns

    cd $directory
    sha256sum --check $"($ARCHIVE).sha256"
    tar --extract --file $ARCHIVE --strip-components=1

    for installer in $INSTALLERS {
        cp $installer.source ($output | path join $installer.destination)
    }

    ./instar assets --generate --output $output
}
