<?php
@ob_start();
@session_start();

error_reporting(0);
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);

date_default_timezone_set("Asia/Kolkata"); 


$otpSession = ($_SESSION['otp'])?$_SESSION['otp']:'';
$otpTime = ($_SESSION['otp_time'])?$_SESSION['otp_time']:0;

if (time() - $otpTime > 60 || $otpSession=="")
{
    session_destroy();
	$status="5";
  	exit;
}

function isFakeName($name) {
    if (strlen($name) < 3) return true; // Very short names are suspicious

    // If name contains no space and has both upper and lower mixed oddly
    if (!strpos($name, ' ') && preg_match('/[A-Z]{2,}/', $name)) {
        return true;
    }
    return false;
}
function isFakePhone($phone) {
    $phone = preg_replace('/[^0-9]/', '', $phone); // Remove non-numeric
    if (strlen($phone) > 12 || strlen($phone) < 7) {
        return true;
    }
    return false;
}
function isFakeEmail($email) {
    $dotCount = substr_count($email, '.');
    if ($dotCount > 4) {  // If more than 4 dots => suspicious
		
        return true;
    }
	if (!filter_var($email, FILTER_VALIDATE_EMAIL)) return true;
	
	$domain = substr(strrchr($email, "@"), 1);
    if (!@checkdnsrr($domain, "MX")) return true;
	
	 $blocked_domains = ['mailinator.com', '10minutemail.com', 'tempmail.com', 'yopmail.com', 'best-domain.site','bubuk.site','web.de','gmx.net','mail.ru'];
    if (in_array(strtolower($domain), $blocked_domains)) return true;
	
    return false;
}



function getUrl_WHATSAPP_interkt($phone,$template,$countrycode,$name,$contact_no,$email_to2,$ref_page)						
{
	
//echo "<br>phone: ".$phone;
//echo "<br>template: ".$template;
//echo "<br>phcountrycodeone: ".$countrycode;
//echo "<br>name: ".$name;
//echo "<br>contact_no: ".$contact_no;
//echo "<br>email_to2: ".$email_to2;
//echo "<br>ref_page: ".$ref_page;
//exit;	
//$apikey="YTBmOWpVNkluMlhmbzUwODRqMkNfTkxKU3NFX2FyRDNobWJ6NDhoSzlfNDo=";
$apikey="X25oZFVIUTQzWDdUeW9XdDhEM25FanpmUnU4OFdfNlhmel9iMXhqMFd6RTo=";
	
$curl = curl_init();

curl_setopt_array($curl, array(
  CURLOPT_URL => 'https://api.interakt.ai/v1/public/message/',
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_ENCODING => '',
  CURLOPT_MAXREDIRS => 10,
  CURLOPT_TIMEOUT => 0,
  CURLOPT_FOLLOWLOCATION => true,
  CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
  CURLOPT_CUSTOMREQUEST => 'POST',
  CURLOPT_POSTFIELDS =>'{
    "countryCode": "+'.$countrycode.'",
    "phoneNumber": "'.$phone.'",
    "callbackData": "NA",
    "type": "Template",
    "template": {
        "name": "'.$template.'",
        "languageCode": "en",
        "bodyValues": [
          	"'.$name.'",
			"'.$contact_no.' (Verified)",
			"'.$email_to2.'",
			"'.$ref_page.'"		
        ]
    }
}',
  CURLOPT_HTTPHEADER => array(
    'Authorization: Basic '.$apikey,
    'Content-Type: application/json',
    'Cookie: ApplicationGatewayAffinity=a8f6ae06c0b3046487ae2c0ab287e175; ApplicationGatewayAffinityCORS=a8f6ae06c0b3046487ae2c0ab287e175'
  ),
));

$response = curl_exec($curl);

curl_close($curl);
return $response;

}

//exit;
/*==================================== Below variables to review START ========================================*/
	define('DB_SERVER', '65.0.39.16'); 
	define('DB_USERNAME','combri_compubrai'); 
	define('DB_PASSWORD','*S]*XPanzBs8'); 
	define('DB_DATABASE','combri_dbformcompubrain'); 
	$type_of_form = ["Contact_us_new", "Career_new"];
	// do not Edit below
	$connection = mysqli_connect(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_DATABASE) or die(mysqli_error());
	//$database = mysqli_select_db(DB_DATABASE) or die(mysqli_error());
	$type_of_form=ucwords(str_replace("_"," ",$_POST['type_of_form']));
//	$email_to3="forms@compubrain.in";
	
	$enable_SMTP = true;
	$has_attached_file = false;	
	
	$client_name="CompuBrain"; //Client Full Name
	$client_email_id="info@compubrain.in"; //Email id, whom to send emails on form submit?
		
	$is_microsite = false;
	$name_if_microsite = 'Demo Microsite Name'; // do not matter if --> $is_microsite = false;
	
	$client_website_url="https://compubrain.com/";
	$client_logo_url_in_png="https://compubrain.com/logo/compubrain-logo-email.png";
	
	$client_file_uploads_path='https://compubrain.com/file_uploads/';
	$digidend_api_url = 'https://demo.compubrain.com:3003/api/submitform/compubraincom';
	$digidendData=[];
	
	$captcha_is_enabled=true;
	$captcha_privatekey = '6LfrDbgZAAAAAJSTWKWdh8onU0QztlLF1-s4W_mF';
	
	// do not Edit below
	$name_if_microsite = (!empty($name_if_microsite))?$name_if_microsite:'Microsite'; 


    /*$name_of_project='';
    if(!empty($_POST['name_of_project']))
    {
        $name_of_project = $_POST['name_of_project'];
    }*/
	
	
	$email_to=$client_email_id;
	$email_subject=$type_of_form." | ".$client_name;	
	if($is_microsite) $email_subject=$type_of_form." | ".$name_if_microsite." | ".$client_name;
    // if($name_of_project) $email_subject=$name_of_project." | ".$type_of_form." | ".$client_name;
	
	
/*==================================== Below variables to review END ========================================*/


if($type_of_form=="Career")
$has_attached_file = true;

function getIp() 
{
$ip=$_SERVER['REMOTE_ADDR'];
  if(!empty($_SERVER['HTTP_CLIENT_IP'])) {
   	$ip=$_SERVER['HTTP_CLIENT_IP'];
  } else if(!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
    	$ip=$_SERVER['HTTP_X_FORWARDED_FOR'];
    }
  return $ip;
}

$name=$_POST['name'];
if (!preg_match("/^[a-zA-Z-,]+(\s{0,1}[a-zA-Z-, ])+(\s{0,1}[a-zA-Z-, ])*$/",$name))
{
	if($type_of_form!="Newsletter")
	$name="";
	else
	$name="User";
}
$email=$_POST['email'];
if(!preg_match('/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}\b/i',$email))
{
  	$email="";
}

// For Check Domain Validation Start
$domain=explode("@",$email);
$domain=end($domain);

if(@checkdnsrr($domain,'ANY')) {

}
else {
	$email="";
}
// For Check Domain Validation End

$contact_no=$_POST['contact_no'];
if(!preg_match("/^([0|\+[0-9]{1,5})?([6-9][0-9]{9})$/",$contact_no)) {
$contact_no="";
}

$email_message=trim(strip_tags($_POST['message']));
if (strlen($email_message) >= 500)
{
	$email_message="";
}

$ip1=getIp();
if(!empty($_SERVER['HTTP_REFERER'])){
	$ref_page=$_SERVER['HTTP_REFERER'];
}


$brochure_link='';
if(!empty($_POST['brochure_link']))
$brochure_link=$_POST['brochure_link'];


$onscreen_thankyou_msgs=array(
"Contact_Us" => "Hello!<br>We appreciate you contacting us.<br>We will circle back shortly.",
"Career" => "Awesome!<br>We appreciate your interest in working with us.<br>Be patient until our team scans through this and based on the relevance revert back.",
"Product_Inquiry" => "Awesome!<br>Thank you for showing your interest.<br>Our relevant officer shall soon address your qualified query.",
"Request_for_Quote" => "Awesome!<br>Thank you for showing your interest.<br>Our relevant officer shall soon address your qualified query.",
"Registration" => "Thank you for taking the time to register.<br>The details have been added to our database.<br>Looking forward to connect.",
"Quick_Inquiry" => "Awesome!<br>Thank you for your query.<br>Our relevant officer shall soon address your qualified query.",
"Book_Appointment" => "Thank you!<br>Looking forward to see you.",
"Newsletter" => "Awesome!<br>Thank you for signing up for our newsletter.<br>Welcome to our mailing list.",
"Request_for_Call_Back" => "Thank you!<br>Our relevant officer shall soon address your qualified query.",
"Download_Brochure" => "Awesome!<br>Thank you for your interest.<br>The requested brochure would have just landed in the inbox of your registered mail address. Given the quirky mailing algorithm, do check your spam if our mail has missed your inbox.");

$auto_response_thankyou_msgs=array(
"Contact_Us" => "We appreciate you contacting us.<br>Trust that our team shall connect, depending on the nature of your query.<br>Thank you.",
"Career" => "We appreciate your interest in working with us.<br>Be patient until our team scans through the details shared and based on the relevance revert back.<br>We wish you all the best.",
"Product_Inquiry" => "Thank you for showing your interest.<br>Our relevant officer shall soon address your qualified query.",
"Request_for_Quote" => "Thank you for showing your interest.<br>Our relevant officer shall soon address your qualified query.",
"Registration" => "Thank you for taking the time to register.<br>The details have been added to our database.<br>Looking forward to connect.",
"Quick_Inquiry" => "Thank you for your query.<br>Our relevant officer shall soon address your qualified query.",
"Book_Appointment" => "Thank you.<br>Looking forward to see you.<br>Should there be any change in your schedule, kindly let us know at your earliest convenience.",
"Newsletter" => "Thank you for signing up for our newsletter.<br>Welcome to our mailing list.",
"Request_for_Call_Back" => "Thank you.<br>Our relevant officer shall soon address your qualified query.",
"Download_Brochure" => "Awesome!<br>Thank you for your interest.<br><a href='$brochure_link' target='_blank'>Click Here to to refer and download your requested brochure.</a>");

if($captcha_is_enabled && isset($_POST['g-recaptcha-response']) && !empty($_POST['g-recaptcha-response'])){
	$verifyResponse = file_get_contents('https://www.google.com/recaptcha/api/siteverify?secret='.$captcha_privatekey.'&response='.$_POST['g-recaptcha-response']);
	$captcha_response = json_decode($verifyResponse);
}elseif(!$captcha_is_enabled){
	$captcha_response=new stdClass();
	$captcha_response->success=true;
}

$name = trim($name);
$phone = trim($contact_no);
$email = trim($email);

if(!$captcha_response->success || (($name=="" || $email=="" || $contact_no=="" || isFakeEmail($email) || isFakeName($name) || isFakePhone($phone)) && $type_of_form!="Newsletter"))
{   
    $captcha_response->success;
//    echo "<br>NAME:.".$name." Email: ".$email. "CONTACT: ".$contact_no." TOF: ".$type_of_form;
	$status="2";
}
else
{
	$digidend_table_name=$_POST['type_of_form'];
	if($is_microsite) $digidend_table_name=$digidend_table_name.'_microsite';
	
	
	$create_init="CREATE TABLE IF NOT EXISTS `".$digidend_table_name."` (`id` int(11) unsigned NOT NULL auto_increment, ";
	
	$collective_create_init="CREATE TABLE IF NOT EXISTS `collective_data` (`id` int(11) unsigned NOT NULL auto_increment, `name` varchar(150)	NOT NULL, `email` varchar(150) NOT NULL, `phone` varchar(150)	NOT NULL, `page` text NOT NULL,`ip` varchar(20) NOT NULL,`datetime` datetime NOT NULL, PRIMARY KEY (`ID`), UNIQUE KEY `email` (`email`,`phone`));";
	
	$collective_insert_init="insert into `collective_data` (name,email,phone,page,ip,datetime) values ('".addslashes($_POST['name'])."','".addslashes($_POST['email'])."','".addslashes($_POST['contact_no'])."','".$ref_page."','".$ip1."','".date('Y-m-d H:i:s')."')";	
		
	$insert_init="insert into `".$digidend_table_name."` ";
	$insert_temp1='';
	$insert_temp2='';
	
	

	$email_message="<table cellpadding='15px' cellspacing='0px' style='width: auto; color: #333; padding: 20px; font-family: Open Sans, sans-serif; border: 3px dashed #333;' border='0' bordercolor='#fff' align='center'>
	  <tr align='center'>
		<td colspan='2' bgColor='#f2f2f2'><a href='".$client_website_url."' target='_blank'><img src='".$client_logo_url_in_png."'  alt='".$client_name." Logo' /></a></td>
	  </tr>";
	  foreach($_POST as $key => $value)
		{
			if($key != 'type_of_form' && $key != 'g-recaptcha-response')
			{
				$email_message.="<tr>
					<td align='right' bgColor='#f2f2f2'><strong>".str_replace("_"," ",ucfirst($key)).":</strong></td>
					<td bgColor='#f6f6f6'>".$value."</td>
				</tr>";
				$create_init.="`".ucfirst($key)."` text NOT NULL,";	
				
				$insert_temp1.='`'.ucfirst($key)."`,";	
				$insert_temp2.="'".addslashes($value)."',";
				$digidendData[$key] = trim(addslashes($value));				
			}
		}
	  
	  if(!empty($ref_page)){
		$email_message.="<tr>
		<td align='right' bgColor='#f2f2f2'><strong>URL:</strong></td>
		<td bgColor='#f6f6f6'><a href='".$ref_page."' target='_blank'>".$ref_page."</a></td>
	  	</tr>";
	  }
	$email_message.="<tr>
		<td align='right' bgColor='#f2f2f2'><strong>Visitor IP:</strong></td>
		<td bgColor='#f6f6f6'>".$ip1."</td>
	  </tr>
	</table>";
	
	
	$email_headers="From: ".$name."<".$email.">\r\n";
	$email_headers.="MIME-Version: 1.0\r\n";
	$email_headers.="Content-Type: text/html; charset=ISO-8859-1\r\n";
	
	if($has_attached_file){
		
			//Attachment
			if (!file_exists('file_uploads')) {
				mkdir('file_uploads', 0777, true);
			}
			
			$uploadpaths='';			
			$ticketno=str_replace(' ','_',preg_replace('/[^\w ]/u','_',$client_name.' '.$type_of_form)).'_digidend_uploads_';			
			foreach($_FILES as $userfile)
			{
				$tmp_name = $userfile['tmp_name'];
				$type = $userfile['type'];
				$file_name = $userfile['name'];
				$size = $userfile['size'];
				if (file_exists($tmp_name))
				{
				   if(is_uploaded_file($tmp_name))
				   {
					   	$ext=pathinfo($file_name,PATHINFO_EXTENSION);
					  	$fileuplaodname=$ticketno.date('d_m_Y_H_i_s').rand(0,99999).".".$ext;
					  
						copy($tmp_name,"file_uploads/".$fileuplaodname);
						$uploadpaths.=$client_file_uploads_path.$fileuplaodname.',';
					}
				}
			}		
			$uploadpaths=trim($uploadpaths,",");		
			$create_init.="`uploads` text NOT NULL,";			
			$insert_temp1.="uploads,";
			$insert_temp2.="'".addslashes($uploadpaths)."',";
			$digidendData['uploads'] = addslashes($uploadpaths);
			
			$alter_add_uploads="ALTER TABLE `".$digidend_table_name."` ADD `uploads` TEXT NOT NULL  AFTER `page`;";
			//mysqli_query($connection,$alter_add_uploads);
			//Attachment END
	}
	
	$create_init.=" `page` text NOT NULL,`ip` varchar(20) NOT NULL,`datetime` datetime NOT NULL, PRIMARY KEY (`ID`));";
	
	//$insert_temp1 = rtrim($insert_temp1,',');
	$insert_temp1 = $insert_temp1.'page,ip,datetime';
	$insert_init = $insert_init."(".$insert_temp1.") "."values (".$insert_temp2."'".$ref_page."','".$ip1."','".date('Y-m-d H:i:s')."')";
	//echo $insert_init;
	 mysqli_query($connection,$create_init);
	 $rsins=mysqli_query($connection,$insert_init);
	if($rsins)
	{
	 mysqli_query($connection,$collective_create_init);
	 $rscoll=mysqli_query($connection,$collective_insert_init);
	}
	 mysqli_close($connection);
	
	$digidendData['page'] = $ref_page;
	$digidendData['ip'] = $ip1;
	$digidendData['type_of_form'] = $_POST['type_of_form'];
	
	$ch = curl_init($digidend_api_url);
	curl_setopt($ch, CURLOPT_POST, true);
	curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
	curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
	curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "POST");
	curl_setopt($ch, CURLOPT_POSTFIELDS, $digidendData);
	curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
	curl_setopt($ch, CURLOPT_TIMEOUT, 20);
	$response = curl_exec($ch);
	if (curl_errno($ch)) {
		echo "cURL Error: " . curl_error($ch);
	} else {
		// echo "API Response: " . $response;
	}
	
	curl_close($ch);

	$status="1";
	$email_to2=$email;
	$email_message2="<div style='margin: 50px;'>
  <table cellpadding='10px' cellspacing='10px' bgcolor='#ff6410' style='border-spacing: 0; width: auto; color: #333; padding: 30px; font-family: Trebuchet MS, sans-serif; border-radius: 40px; color: #fff' border='0' align='center'>
    <tr align='center'>
      <td bgColor='#fff' style='width: auto; color: #333; padding: 50px 1px 0 1px; border-radius: 40px 40px 0px 0px; line-height: 12px;' border='0' align='center'><a href='".$client_website_url."' target='_blank'><img src='".$client_logo_url_in_png."'  alt='".$client_name." Logo' width='100%' /></a></td>
    </tr>
    <tr bgcolor='#242424'>
      <td style=' padding: 30px; text-transform: uppercase; font-size: 26px;'><h3 style='margin: 0px;'>Here to make THE <br>
          INTERNET a better place.</h3></td>
    </tr>
    <tr bgcolor='#2d2d2d'>
      <td style='padding: 30px;'><p align='center'><font size='+2'><strong>Thank You!</strong></font></p>
        ";
        if($type_of_form!="Newsletter"){
        $email_message2.="Dear <strong>$name</strong>,<br />
        <br />
        ";
        }
        $email_message2.=$auto_response_thankyou_msgs[$_POST['type_of_form']]."</td>
    </tr>
    <tr bgcolor='#2d2d2d' style='width: auto;'>
      <td style='border-radius: 0px 0px 40px 40px; padding: 0px 30px 30px;'>Regards,<br />
        <strong>".$client_name."</strong><br />
        <br />
        <font size='2'>This is an auto generated email. PLEASE DO NOT REPLY directly to this email.</font></td>
    </tr>
  </table>
</div>";
	
	
}


$Mail_Msg='';
if($status=="1") {
	$Mail_Msg="<div class='alert alert-success'>".$onscreen_thankyou_msgs[$_POST['type_of_form']]."</div>";
}
else if($status=="2") {
	$Mail_Msg="<div class='alert alert-danger'>It seems you are not submitting all the details as they are expected.</div>";
}
else if($status=="0") {
	$Mail_Msg="<div class='alert alert-danger'>Sorry! Some Technical issue occured. Please try again after sometime.</div>";
}
else if($status=="5") {
//	$Mail_Msg="<div class='alert alert-danger'>Sorry! Some Technical issue occured. Please try again after sometime.</div>";
	echo "<div class='alert alert-danger'>Sorry! OTP expired. Please try again.</div>";
	
}
echo $Mail_Msg;

//if(($status=="1" || $status=="0") && $rsins)
if($status!="5" && $status!="2")
		{

			$contacrt_no= $contact_no; 
			//$countrycode=$_POST['country_code'];
			//$countrycode=str_replace("-","",str_replace(")","",str_replace(")","",str_replace("(","",str_replace("+","",str_replace(" ","",$countrycode))))));
			$countrycode="91";
//			$template="compubrain_newinquiry"; // 08-04-2025
			$template="compubrain_newinquiryv4";
	
			// $output = getUrl_WHATSAPP_interkt("9909979000",$template,$countrycode,$name,$contact_no,$email_to2,$ref_page);
			// $output = getUrl_WHATSAPP_interkt("9998199304",$template,$countrycode,$name,$contact_no,$email_to2,$ref_page);
	
		//			$res=json_decode($output,true);
		//			if($res['result']) return true;		
		//			else return false;	
		}


	$dataPass->clientname = $client_name;
	$dataPass->clientid = $client_email_id;
	$dataPass->mailsubject = $email_subject;
	$dataPass->mail_message = $email_message;
	$dataPass->auto_response_msg = $email_message2;
	$dataPass->isattachment = $has_attached_file;
	if($has_attached_file)
		$dataPass->files = $_FILES;
	$dataPass->name = $name;
	$dataPass->email = $email_to2;
	$dataPass->communication = 'EMAIL';
	$dataPass->status = $status;
	$dataPass->sucessMsg = $Mail_Msg;
	$dataPasss = json_encode($dataPass);
	echo $dataPasss;

?>